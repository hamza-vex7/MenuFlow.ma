import { prisma } from "@/lib/db/prisma";
import { BillingError } from "@/lib/billing-errors";
import { PLAN_ORDER, type PlanKey } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";
import { getPaymentProvider, isDevBillingEnabled, resolvePaymentProviderName } from "@/services/billing/provider";
import { applyNormalizedWebhook } from "@/services/billing/lifecycle";
import { addBillingPeriod, addDays } from "@/services/billing/period";
import { getSetting, writeAuditLog } from "@/services/platform-config";
import { ensureDefaultPlans } from "@/services/pricing";
import type { NormalizedWebhookEvent } from "@/services/billing/types";

function isPaidPlan(priceMinor: number) {
  return priceMinor > 0;
}

async function loadPlanOrThrow(planKey: string) {
  await ensureDefaultPlans();
  const plan =
    (await prisma.subscriptionPlanDef.findUnique({
      where: { key: planKey.toUpperCase() },
      include: { priceVersions: { where: { isCurrent: true }, take: 1 } },
    })) ??
    (await prisma.subscriptionPlanDef.findUnique({
      where: { slug: planKey.toLowerCase() },
      include: { priceVersions: { where: { isCurrent: true }, take: 1 } },
    }));
  if (!plan) throw new BillingError("Plan introuvable.", "PLAN_NOT_FOUND", 404);
  return plan;
}

export async function getBillingConfig() {
  const [grace, trialEnabled, trialDays, trialPlan] = await Promise.all([
    getSetting<number>("billing.gracePeriodDays").catch(() => 7),
    getSetting<boolean>("billing.trialEnabled").catch(() => false),
    getSetting<number>("billing.trialDurationDays").catch(() => 7),
    getSetting<string>("billing.trialPlan").catch(() => "PRO"),
  ]);
  return {
    gracePeriodDays: Number.isFinite(Number(grace)) ? Number(grace) : 7,
    trialEnabled: Boolean(trialEnabled),
    trialDurationDays: Number.isFinite(Number(trialDays)) ? Number(trialDays) : 7,
    trialPlan: String(trialPlan || "PRO"),
  };
}

export async function assignInitialSubscription(restaurantId: string) {
  const config = await getBillingConfig();
  const now = new Date();

  if (config.trialEnabled) {
    const trialPlan = await loadPlanOrThrow(config.trialPlan);
    const trialEnd = addDays(now, config.trialDurationDays);
    return prisma.subscription.upsert({
      where: { restaurantId },
      create: {
        restaurantId,
        plan: trialPlan.key,
        planDefId: trialPlan.id,
        status: "TRIALING",
        provider: "none",
        startDate: now,
        currentPeriodStart: now,
        currentPeriodEnd: trialEnd,
        renewalDate: trialEnd,
        trialStart: now,
        trialEnd,
        priceMinor: 0,
        currency: trialPlan.currency,
        billingInterval: trialPlan.billingInterval,
      },
      update: {},
    });
  }

  const free = await loadPlanOrThrow("FREE");
  const periodEnd = addBillingPeriod(now, free.billingInterval);
  return prisma.subscription.upsert({
    where: { restaurantId },
    create: {
      restaurantId,
      plan: free.key,
      planDefId: free.id,
      status: "ACTIVE",
      provider: "none",
      startDate: now,
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      renewalDate: periodEnd,
      priceMinor: free.priceMinor,
      currency: free.currency,
      billingInterval: free.billingInterval,
    },
    update: {},
  });
}

export async function startCheckout(input: {
  restaurantId: string;
  restaurantName: string;
  email: string;
  planKey: string;
}) {
  const plan = await loadPlanOrThrow(input.planKey);
  if (!plan.isActive) {
    throw new BillingError("Ce plan n'est plus disponible.", "PLAN_INACTIVE", 400);
  }

  const version = plan.priceVersions[0] ?? null;
  const amountMinor = version?.priceMinor ?? plan.priceMinor;
  const currency = version?.currency ?? plan.currency;
  const billingInterval = version?.billingInterval ?? plan.billingInterval;

  if (!isPaidPlan(amountMinor)) {
    return switchToFree(input.restaurantId);
  }

  const provider = getPaymentProvider();
  const existing = await prisma.subscription.findUnique({ where: { restaurantId: input.restaurantId } });

  const checkout = await prisma.billingCheckoutSession.create({
    data: {
      restaurantId: input.restaurantId,
      subscriptionId: existing?.id,
      planId: plan.id,
      priceVersionId: version?.id ?? null,
      planKey: plan.key,
      amountMinor,
      currency,
      billingInterval,
      status: "pending",
      provider: provider.name,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      returnUrl: absoluteUrl("/checkout/success"),
      cancelUrl: absoluteUrl("/checkout/cancel"),
    },
  });

  const session = await provider.createCheckoutSession({
    restaurantId: input.restaurantId,
    restaurantName: input.restaurantName,
    email: input.email,
    planKey: plan.key,
    planName: plan.name,
    amountMinor,
    currency,
    billingInterval,
    successUrl: absoluteUrl(`/checkout/success?checkout=${checkout.id}`),
    cancelUrl: absoluteUrl(`/checkout/cancel?checkout=${checkout.id}`),
    metadata: {
      checkoutId: checkout.id,
      restaurantId: input.restaurantId,
      plan: plan.key,
      priceMinor: String(amountMinor),
      currency,
    },
  });

  await prisma.billingCheckoutSession.update({
    where: { id: checkout.id },
    data: { providerSessionId: session.sessionId },
  });

  return {
    checkoutId: checkout.id,
    checkoutUrl: session.url,
    provider: session.provider,
    amountMinor,
    currency,
    billingInterval,
    plan: { key: plan.key, name: plan.name, slug: plan.slug },
  };
}

export async function switchToFree(restaurantId: string) {
  const free = await loadPlanOrThrow("FREE");
  const now = new Date();
  const subscription = await prisma.subscription.upsert({
    where: { restaurantId },
    create: {
      restaurantId,
      plan: "FREE",
      planDefId: free.id,
      status: "ACTIVE",
      provider: "none",
      startDate: now,
      currentPeriodStart: now,
      currentPeriodEnd: addBillingPeriod(now, free.billingInterval),
      renewalDate: addBillingPeriod(now, free.billingInterval),
      priceMinor: free.priceMinor,
      currency: free.currency,
      billingInterval: free.billingInterval,
      cancelAtPeriodEnd: false,
    },
    update: {
      plan: "FREE",
      planDefId: free.id,
      status: "ACTIVE",
      providerSubscriptionId: null,
      stripeSubId: null,
      priceMinor: free.priceMinor,
      currency: free.currency,
      billingInterval: free.billingInterval,
      cancelAtPeriodEnd: false,
      cancelledAt: now,
    },
  });
  return { subscription, notice: "Vous êtes passé au plan Free." };
}

export async function cancelAtPeriodEnd(restaurantId: string) {
  const sub = await prisma.subscription.findUnique({ where: { restaurantId } });
  if (!sub) throw new BillingError("Abonnement introuvable.", "NOT_FOUND", 404);
  if (sub.plan === "FREE") {
    throw new BillingError("Le plan Free ne nécessite pas d'annulation.", "NOOP", 400);
  }

  const provider = getPaymentProvider();
  if (sub.providerSubscriptionId) {
    await provider.cancelSubscription(sub.providerSubscriptionId);
  }

  const updated = await prisma.subscription.update({
    where: { restaurantId },
    data: {
      cancelAtPeriodEnd: true,
      cancelledAt: new Date(),
    },
  });
  return updated;
}

export async function resumeSubscription(restaurantId: string) {
  const sub = await prisma.subscription.findUnique({ where: { restaurantId } });
  if (!sub) throw new BillingError("Abonnement introuvable.", "NOT_FOUND", 404);
  if (!sub.cancelAtPeriodEnd) {
    throw new BillingError("Aucune annulation n'est planifiée.", "NOOP", 400);
  }

  const provider = getPaymentProvider();
  if (sub.providerSubscriptionId) {
    await provider.resumeSubscription(sub.providerSubscriptionId);
  }

  return prisma.subscription.update({
    where: { restaurantId },
    data: { cancelAtPeriodEnd: false, cancelledAt: null, status: "ACTIVE" },
  });
}

export async function processExpiredSubscriptions(now = new Date()) {
  const config = await getBillingConfig();
  const graceMs = config.gracePeriodDays * 24 * 60 * 60 * 1000;

  const due = await prisma.subscription.findMany({
    where: {
      OR: [
        { cancelAtPeriodEnd: true, currentPeriodEnd: { lte: now }, status: { in: ["ACTIVE", "TRIALING"] } },
        { status: "TRIALING", trialEnd: { lte: now } },
        { status: "PAST_DUE", currentPeriodEnd: { lte: new Date(now.getTime() - graceMs) } },
      ],
    },
  });

  const free = await loadPlanOrThrow("FREE");
  for (const sub of due) {
    await prisma.subscription.update({
      where: { id: sub.id },
      data: {
        plan: "FREE",
        planDefId: free.id,
        status: sub.status === "TRIALING" ? "EXPIRED" : "EXPIRED",
        cancelAtPeriodEnd: false,
        priceMinor: free.priceMinor,
        currency: free.currency,
        billingInterval: free.billingInterval,
        providerSubscriptionId: null,
        stripeSubId: null,
      },
    });
  }
  return due.length;
}

export async function adminAssignPlan(input: {
  restaurantId: string;
  planKey: string;
  reason: string;
  adminUserId: string;
  extendDays?: number;
  grantTrial?: boolean;
}) {
  if (!input.reason.trim()) {
    throw new BillingError("Une raison est requise pour cette action.", "REASON_REQUIRED", 400);
  }
  const plan = await loadPlanOrThrow(input.planKey);
  const existing = await prisma.subscription.findUnique({ where: { restaurantId: input.restaurantId } });
  const now = new Date();
  const periodEnd = input.extendDays
    ? addDays(existing?.currentPeriodEnd && existing.currentPeriodEnd > now ? existing.currentPeriodEnd : now, input.extendDays)
    : addBillingPeriod(now, plan.billingInterval);

  const updated = await prisma.subscription.upsert({
    where: { restaurantId: input.restaurantId },
    create: {
      restaurantId: input.restaurantId,
      plan: plan.key,
      planDefId: plan.id,
      status: input.grantTrial ? "TRIALING" : "ACTIVE",
      provider: "manual",
      startDate: now,
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      renewalDate: periodEnd,
      trialStart: input.grantTrial ? now : null,
      trialEnd: input.grantTrial ? periodEnd : null,
      priceMinor: plan.priceMinor,
      currency: plan.currency,
      billingInterval: plan.billingInterval,
    },
    update: {
      plan: plan.key,
      planDefId: plan.id,
      status: input.grantTrial ? "TRIALING" : "ACTIVE",
      currentPeriodEnd: periodEnd,
      renewalDate: periodEnd,
      cancelAtPeriodEnd: false,
      cancelledAt: null,
      trialStart: input.grantTrial ? now : undefined,
      trialEnd: input.grantTrial ? periodEnd : undefined,
      priceMinor: existing?.priceMinor ?? plan.priceMinor,
      currency: existing?.currency ?? plan.currency,
    },
  });

  await writeAuditLog({
    adminUserId: input.adminUserId,
    action: input.grantTrial ? "grant_trial" : "assign_plan",
    resourceType: "subscription",
    resourceId: updated.id,
    oldValue: existing,
    newValue: { plan: plan.key, reason: input.reason, extendDays: input.extendDays ?? null },
  });

  return updated;
}

export async function adminCancelSubscription(input: {
  restaurantId: string;
  reason: string;
  adminUserId: string;
  immediate?: boolean;
}) {
  if (!input.reason.trim()) {
    throw new BillingError("Une raison est requise pour cette action.", "REASON_REQUIRED", 400);
  }
  const existing = await prisma.subscription.findUnique({ where: { restaurantId: input.restaurantId } });
  if (!existing) throw new BillingError("Abonnement introuvable.", "NOT_FOUND", 404);

  const updated = input.immediate
    ? await (async () => {
        const free = await loadPlanOrThrow("FREE");
        return prisma.subscription.update({
          where: { restaurantId: input.restaurantId },
          data: {
            plan: "FREE",
            planDefId: free.id,
            status: "CANCELLED",
            cancelAtPeriodEnd: false,
            cancelledAt: new Date(),
          },
        });
      })()
    : await prisma.subscription.update({
        where: { restaurantId: input.restaurantId },
        data: { cancelAtPeriodEnd: true, cancelledAt: new Date() },
      });

  await writeAuditLog({
    adminUserId: input.adminUserId,
    action: input.immediate ? "cancel_subscription_immediate" : "cancel_subscription",
    resourceType: "subscription",
    resourceId: updated.id,
    oldValue: existing,
    newValue: { reason: input.reason },
  });
  return updated;
}

export async function adminReactivateSubscription(input: {
  restaurantId: string;
  reason: string;
  adminUserId: string;
}) {
  if (!input.reason.trim()) {
    throw new BillingError("Une raison est requise pour cette action.", "REASON_REQUIRED", 400);
  }
  const existing = await prisma.subscription.findUnique({ where: { restaurantId: input.restaurantId } });
  if (!existing) throw new BillingError("Abonnement introuvable.", "NOT_FOUND", 404);
  const updated = await prisma.subscription.update({
    where: { restaurantId: input.restaurantId },
    data: { status: "ACTIVE", cancelAtPeriodEnd: false, cancelledAt: null },
  });
  await writeAuditLog({
    adminUserId: input.adminUserId,
    action: "reactivate_subscription",
    resourceType: "subscription",
    resourceId: updated.id,
    oldValue: existing,
    newValue: { reason: input.reason },
  });
  return updated;
}

export async function simulateDevEvent(event: NormalizedWebhookEvent) {
  if (!isDevBillingEnabled()) {
    throw new BillingError("Le simulateur n'est disponible qu'en développement.", "DEV_ONLY", 403);
  }
  return applyNormalizedWebhook(event);
}

export function billingProviderInfo() {
  return {
    provider: resolvePaymentProviderName(),
    configured: getPaymentProvider().isConfigured(),
    devSimulator: isDevBillingEnabled(),
    plans: PLAN_ORDER as unknown as PlanKey[],
  };
}
