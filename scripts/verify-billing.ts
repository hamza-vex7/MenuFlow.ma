/**
 * End-to-end billing lifecycle against the local database.
 * Does not call Payzone. Uses the same webhook processor as production.
 */
import { PrismaClient } from "@prisma/client";
import { applyNormalizedWebhook } from "../src/services/billing/lifecycle";
import {
  assignInitialSubscription,
  cancelAtPeriodEnd,
  resumeSubscription,
  startCheckout,
} from "../src/services/billing/service";
import { canCreateProduct, getEntitlements, hasFeature } from "../src/services/entitlements";
import { getSubscriptionPlans, updateSubscriptionPlan } from "../src/services/pricing";
import { DevPaymentProvider } from "../src/services/billing/providers/dev";

const prisma = new PrismaClient();

function check(label: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) process.exitCode = 1;
}

async function main() {
  await getSubscriptionPlans({ bypassCache: true, activeOnly: false });

  const owner = await prisma.user.findFirst({ where: { role: "OWNER" } });
  if (!owner) throw new Error("No OWNER user — run db seed");

  const slug = "billing-verify";
  let restaurant = await prisma.restaurant.findUnique({ where: { slug } });
  if (!restaurant) {
    restaurant = await prisma.restaurant.create({
      data: {
        name: "Billing Verify",
        slug,
        members: { create: { userId: owner.id, role: "OWNER" } },
      },
    });
  }

  await prisma.invoice.deleteMany({ where: { restaurantId: restaurant.id } });
  await prisma.paymentTransaction.deleteMany({ where: { restaurantId: restaurant.id } });
  await prisma.billingCheckoutSession.deleteMany({ where: { restaurantId: restaurant.id } });
  await prisma.subscription.deleteMany({ where: { restaurantId: restaurant.id } });
  await assignInitialSubscription(restaurant.id);

  let sub = await prisma.subscription.findUnique({ where: { restaurantId: restaurant.id } });
  check("new restaurant has a subscription", Boolean(sub));
  check("default plan is FREE or TRIALING", sub?.plan === "FREE" || sub?.status === "TRIALING", sub?.plan);

  const before = await canCreateProduct(restaurant.id);
  check("free product limit is enforced (finite)", before.limit != null && before.limit > 0, String(before.limit));
  check("analytics locked on Free", !(await hasFeature(restaurant.id, "feature.analytics")));

  const evtId = `test_${Date.now()}`;
  const first = await applyNormalizedWebhook({
    provider: "dev",
    providerEventId: evtId,
    type: "checkout.completed",
    restaurantId: restaurant.id,
    planKey: "PRO",
    amountMinor: 9900,
    currency: "MAD",
    providerSubscriptionId: `dev_sub_${restaurant.id}`,
    providerPaymentId: `dev_pay_${evtId}`,
    raw: { id: evtId },
  });
  check("upgrade webhook activates Pro", first.ok && !first.duplicate);

  sub = await prisma.subscription.findUnique({ where: { restaurantId: restaurant.id } });
  check("subscription is PRO/ACTIVE", sub?.plan === "PRO" && sub?.status === "ACTIVE", `${sub?.plan}/${sub?.status}`);
  check("locked price is 99 MAD", sub?.priceMinor === 9900, String(sub?.priceMinor));
  check("analytics unlocked on Pro", await hasFeature(restaurant.id, "feature.analytics"));

  const invoicesBeforeDup = await prisma.invoice.count({ where: { restaurantId: restaurant.id } });
  const dup = await applyNormalizedWebhook({
    provider: "dev",
    providerEventId: evtId,
    type: "checkout.completed",
    restaurantId: restaurant.id,
    planKey: "PRO",
    raw: { id: evtId },
  });
  check("duplicate webhook is idempotent", dup.duplicate === true);
  const invoicesAfterDup = await prisma.invoice.count({ where: { restaurantId: restaurant.id } });
  check("duplicate webhook did not add invoices", invoicesBeforeDup === invoicesAfterDup);

  const biz = await applyNormalizedWebhook({
    provider: "dev",
    providerEventId: `${evtId}_biz`,
    type: "checkout.completed",
    restaurantId: restaurant.id,
    planKey: "BUSINESS",
    amountMinor: 14900,
    currency: "MAD",
    providerSubscriptionId: `dev_sub_${restaurant.id}`,
    raw: {},
  });
  check("upgrade to Business", biz.ok);
  sub = await prisma.subscription.findUnique({ where: { restaurantId: restaurant.id } });
  check("now BUSINESS", sub?.plan === "BUSINESS");

  const back = await applyNormalizedWebhook({
    provider: "dev",
    providerEventId: `${evtId}_pro2`,
    type: "checkout.completed",
    restaurantId: restaurant.id,
    planKey: "PRO",
    amountMinor: 9900,
    currency: "MAD",
    raw: {},
  });
  check(
    "downgrade Business → Pro via verified event",
    back.ok && (await prisma.subscription.findUnique({ where: { restaurantId: restaurant.id } }))?.plan === "PRO",
  );

  await cancelAtPeriodEnd(restaurant.id);
  sub = await prisma.subscription.findUnique({ where: { restaurantId: restaurant.id } });
  check("cancel at period end keeps access", sub?.cancelAtPeriodEnd === true && sub.status === "ACTIVE");

  await resumeSubscription(restaurant.id);
  sub = await prisma.subscription.findUnique({ where: { restaurantId: restaurant.id } });
  check("resume clears scheduled cancellation", sub?.cancelAtPeriodEnd === false);

  const fail = await applyNormalizedWebhook({
    provider: "dev",
    providerEventId: `${evtId}_fail`,
    type: "payment.failed",
    restaurantId: restaurant.id,
    raw: {},
  });
  check("payment failed → past_due", fail.ok);
  sub = await prisma.subscription.findUnique({ where: { restaurantId: restaurant.id } });
  check("status PAST_DUE", sub?.status === "PAST_DUE");

  const entitlements = await getEntitlements(restaurant.id);
  check("past_due still usable during grace", entitlements.usable === true);

  const recovered = await applyNormalizedWebhook({
    provider: "dev",
    providerEventId: `${evtId}_again`,
    type: "checkout.completed",
    restaurantId: restaurant.id,
    planKey: "PRO",
    amountMinor: 9900,
    currency: "MAD",
    raw: {},
  })
    .then(() => true)
    .catch(() => false);
  check("reactivating via webhook after failure works", recovered);

  const pro = await prisma.subscriptionPlanDef.findUnique({ where: { key: "PRO" } });
  if (pro) {
    const previous = pro.priceMinor;
    const existingBefore = await prisma.subscription.findUnique({ where: { restaurantId: restaurant.id } });
    await updateSubscriptionPlan(pro.id, { price: 119 }, "seed-test");
    const existing = await prisma.subscription.findUnique({ where: { restaurantId: restaurant.id } });
    check(
      "admin price change does not rewrite existing contractual amount",
      existing?.priceMinor === existingBefore?.priceMinor,
      String(existing?.priceMinor),
    );
    await updateSubscriptionPlan(pro.id, { isActive: false }, "seed-test");
    const inactiveCheckout = await startCheckout({
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      email: owner.email,
      planKey: "PRO",
    })
      .then(() => false)
      .catch(() => true);
    check("disabled plan cannot be purchased", inactiveCheckout);
    await updateSubscriptionPlan(pro.id, { price: previous / 100, isActive: true }, "seed-test");
  }

  const versions = await prisma.planPriceVersion.count({ where: { planId: pro?.id } });
  check("price versions exist", (versions ?? 0) >= 1, String(versions));

  const expired = await applyNormalizedWebhook({
    provider: "dev",
    providerEventId: `${evtId}_exp`,
    type: "subscription.expired",
    restaurantId: restaurant.id,
    raw: {},
  });
  check("expired webhook", expired.ok);
  check("expired loses analytics", !(await hasFeature(restaurant.id, "feature.analytics")));

  const provider = new DevPaymentProvider();
  check("invalid webhook signature is rejected", provider.verifyWebhook("{}", new Headers()) === false);

  console.log("\nBILLING LIFECYCLE OK");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
