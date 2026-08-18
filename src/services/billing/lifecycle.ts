import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { BillingError } from "@/lib/billing-errors";
import { addBillingPeriod, nextInvoiceNumber } from "@/services/billing/period";
import type { NormalizedWebhookEvent } from "@/services/billing/types";
import { ensureDefaultPlans } from "@/services/pricing";

async function loadPlan(planKey: string) {
  await ensureDefaultPlans();
  return (
    (await prisma.subscriptionPlanDef.findUnique({ where: { key: planKey } })) ??
    (await prisma.subscriptionPlanDef.findUnique({ where: { slug: planKey.toLowerCase() } }))
  );
}

async function currentPriceVersion(planId: string) {
  return prisma.planPriceVersion.findFirst({
    where: { planId, isCurrent: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function applyNormalizedWebhook(event: NormalizedWebhookEvent) {
  const existing = await prisma.paymentEvent.findUnique({
    where: { providerEventId: event.providerEventId },
  });
  if (existing?.processed) {
    return { ok: true as const, duplicate: true };
  }

  const stored = existing
    ? existing
    : await prisma.paymentEvent.create({
        data: {
          provider: event.provider,
          providerEventId: event.providerEventId,
          type: event.type,
          payloadJson: JSON.stringify(event.raw ?? {}),
        },
      });

  try {
    await processEvent(event);
    await prisma.paymentEvent.update({
      where: { id: stored.id },
      data: { processed: true, processedAt: new Date(), error: null },
    });
    return { ok: true as const, duplicate: false };
  } catch (error) {
    await prisma.paymentEvent.update({
      where: { id: stored.id },
      data: { error: error instanceof Error ? error.message : "webhook failed" },
    });
    throw error;
  }
}

async function processEvent(event: NormalizedWebhookEvent) {
  switch (event.type) {
    case "checkout.completed":
    case "payment.succeeded":
    case "subscription.created":
    case "subscription.renewed":
      await activateFromEvent(event);
      break;
    case "payment.failed":
      await markPastDue(event);
      break;
    case "subscription.cancelled":
      await cancelImmediate(event);
      break;
    case "subscription.expired":
      await expireToFree(event);
      break;
    case "subscription.updated":
      await applyUpdate(event);
      break;
    case "checkout.cancelled":
      await markCheckout(event.checkoutSessionId, "cancelled");
      break;
    default:
      break;
  }
}

async function markCheckout(checkoutSessionId: string | null | undefined, status: string) {
  if (!checkoutSessionId) return;
  await prisma.billingCheckoutSession.updateMany({
    where: {
      OR: [{ id: checkoutSessionId }, { providerSessionId: checkoutSessionId }],
    },
    data: { status, completedAt: status === "completed" ? new Date() : undefined },
  });
}

async function resolveRestaurantId(event: NormalizedWebhookEvent) {
  if (event.restaurantId) return event.restaurantId;
  if (event.checkoutSessionId) {
    const checkout =
      (await prisma.billingCheckoutSession.findUnique({ where: { id: event.checkoutSessionId } })) ??
      (await prisma.billingCheckoutSession.findUnique({
        where: { providerSessionId: event.checkoutSessionId },
      }));
    return checkout?.restaurantId ?? null;
  }
  if (event.providerSubscriptionId) {
    const sub = await prisma.subscription.findFirst({
      where: { providerSubscriptionId: event.providerSubscriptionId },
    });
    return sub?.restaurantId ?? null;
  }
  return null;
}

async function activateFromEvent(event: NormalizedWebhookEvent) {
  const restaurantId = await resolveRestaurantId(event);
  if (!restaurantId) throw new BillingError("Restaurant introuvable pour cet événement.", "WEBHOOK", 400);

  const checkout = event.checkoutSessionId
    ? ((await prisma.billingCheckoutSession.findUnique({ where: { id: event.checkoutSessionId } })) ??
      (await prisma.billingCheckoutSession.findUnique({
        where: { providerSessionId: event.checkoutSessionId },
      })))
    : await prisma.billingCheckoutSession.findFirst({
        where: { restaurantId, status: "pending" },
        orderBy: { createdAt: "desc" },
      });

  const planKey = event.planKey || checkout?.planKey || "PRO";
  const plan = await loadPlan(planKey);
  if (!plan) throw new BillingError(`Plan ${planKey} introuvable.`, "PLAN_NOT_FOUND", 400);

  const version = await currentPriceVersion(plan.id);
  const now = new Date();
  const periodEnd =
    event.currentPeriodEnd ??
    addBillingPeriod(now, checkout?.billingInterval || plan.billingInterval);
  const amount = event.amountMinor ?? checkout?.amountMinor ?? plan.priceMinor;
  const currency = event.currency ?? checkout?.currency ?? plan.currency;

  const existing = await prisma.subscription.findUnique({ where: { restaurantId } });

  const subscription = await prisma.subscription.upsert({
    where: { restaurantId },
    create: {
      restaurantId,
      plan: plan.key,
      planDefId: plan.id,
      priceVersionId: checkout?.priceVersionId ?? version?.id ?? null,
      status: "ACTIVE",
      provider: event.provider,
      providerCustomerId: event.providerCustomerId,
      providerSubscriptionId: event.providerSubscriptionId,
      stripeCustomerId: event.provider === "stripe" ? event.providerCustomerId : null,
      stripeSubId: event.provider === "stripe" ? event.providerSubscriptionId : null,
      startDate: now,
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      renewalDate: periodEnd,
      cancelAtPeriodEnd: false,
      cancelledAt: null,
      priceMinor: amount,
      currency,
      billingInterval: checkout?.billingInterval || plan.billingInterval,
    },
    update: {
      plan: plan.key,
      planDefId: plan.id,
      priceVersionId: checkout?.priceVersionId ?? version?.id ?? existing?.priceVersionId,
      status: "ACTIVE",
      provider: event.provider,
      providerCustomerId: event.providerCustomerId ?? undefined,
      providerSubscriptionId: event.providerSubscriptionId ?? undefined,
      stripeCustomerId:
        event.provider === "stripe" ? event.providerCustomerId ?? undefined : undefined,
      stripeSubId: event.provider === "stripe" ? event.providerSubscriptionId ?? undefined : undefined,
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      renewalDate: periodEnd,
      cancelAtPeriodEnd: false,
      cancelledAt: null,
      priceMinor: event.type === "checkout.completed" || event.type === "subscription.created" ? amount : undefined,
      currency: event.type === "checkout.completed" || event.type === "subscription.created" ? currency : undefined,
      billingInterval:
        event.type === "checkout.completed" || event.type === "subscription.created"
          ? checkout?.billingInterval || plan.billingInterval
          : undefined,
    },
  });

  if (checkout) {
    await prisma.billingCheckoutSession.update({
      where: { id: checkout.id },
      data: {
        status: "completed",
        completedAt: now,
        subscriptionId: subscription.id,
        providerSessionId: checkout.providerSessionId ?? event.checkoutSessionId,
      },
    });
  }

  const invoiceNumber = await nextInvoiceNumber(prisma);
  const invoice = await prisma.invoice.create({
    data: {
      restaurantId,
      subscriptionId: subscription.id,
      invoiceNumber,
      description: `MenuFlow ${plan.name}`,
      planKey: plan.key,
      amountMinor: amount,
      currency,
      status: "paid",
      periodStart: now,
      periodEnd,
      issuedAt: now,
      paidAt: now,
    },
  });

  await prisma.paymentTransaction.create({
    data: {
      restaurantId,
      subscriptionId: subscription.id,
      invoiceId: invoice.id,
      provider: event.provider,
      providerPaymentId: event.providerPaymentId,
      providerEventId: event.providerEventId,
      amountMinor: amount,
      currency,
      status: "succeeded",
      paymentType: event.type === "subscription.renewed" ? "renewal" : "subscription",
    },
  });
}

async function markPastDue(event: NormalizedWebhookEvent) {
  const restaurantId = await resolveRestaurantId(event);
  if (!restaurantId) return;
  await prisma.subscription.updateMany({
    where: { restaurantId },
    data: { status: "PAST_DUE" },
  });
  await prisma.paymentTransaction.create({
    data: {
      restaurantId,
      provider: event.provider,
      providerPaymentId: event.providerPaymentId,
      providerEventId: event.providerEventId,
      amountMinor: event.amountMinor ?? 0,
      currency: event.currency ?? "MAD",
      status: "failed",
      paymentType: "subscription",
    },
  });
}

async function cancelImmediate(event: NormalizedWebhookEvent) {
  const restaurantId = await resolveRestaurantId(event);
  if (!restaurantId) return;
  const now = new Date();
  await prisma.subscription.updateMany({
    where: { restaurantId },
    data: {
      status: "CANCELLED",
      cancelAtPeriodEnd: false,
      cancelledAt: now,
    },
  });
}

async function expireToFree(event: NormalizedWebhookEvent) {
  const restaurantId = await resolveRestaurantId(event);
  if (!restaurantId) return;
  const free = await loadPlan("FREE");
  const now = new Date();
  await prisma.subscription.updateMany({
    where: { restaurantId },
    data: {
      plan: "FREE",
      planDefId: free?.id ?? null,
      status: "EXPIRED",
      cancelAtPeriodEnd: false,
      cancelledAt: now,
      providerSubscriptionId: null,
      stripeSubId: null,
      priceMinor: free?.priceMinor ?? 0,
      currency: free?.currency ?? "MAD",
      billingInterval: free?.billingInterval ?? "month",
    },
  });
}

async function applyUpdate(event: NormalizedWebhookEvent) {
  const restaurantId = await resolveRestaurantId(event);
  if (!restaurantId) return;
  const data: Prisma.SubscriptionUpdateManyMutationInput = {};
  if (event.cancelAtPeriodEnd != null) data.cancelAtPeriodEnd = event.cancelAtPeriodEnd;
  if (event.currentPeriodEnd) {
    data.currentPeriodEnd = event.currentPeriodEnd;
    data.renewalDate = event.currentPeriodEnd;
  }
  if (event.planKey) data.plan = event.planKey;
  if (Object.keys(data).length) {
    await prisma.subscription.updateMany({ where: { restaurantId }, data });
  }
}
