import type { Subscription, SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { PLAN_ORDER, type PlanKey } from "@/lib/constants";
import { FeatureLockedError, PlanLimitError } from "@/lib/billing-errors";
import { getBillingConfig, processExpiredSubscriptions } from "@/services/billing/service";
import { isFeatureEnabled } from "@/services/platform-config";
import { getSubscriptionPlanByKey } from "@/services/pricing";

const ACCESS_STATUSES = new Set<SubscriptionStatus>(["ACTIVE", "TRIALING", "PAST_DUE"]);

export type Entitlements = {
  restaurantId: string;
  subscription: Subscription | null;
  planKey: string;
  plan: Awaited<ReturnType<typeof getSubscriptionPlanByKey>>;
  status: SubscriptionStatus;
  usable: boolean;
  reason?: "expired" | "cancelled" | "unpaid" | "grace";
};

export async function getCurrentSubscription(restaurantId: string) {
  await processExpiredSubscriptions().catch(() => undefined);
  return prisma.subscription.findUnique({
    where: { restaurantId },
    include: { planDef: true, priceVersion: true },
  });
}

export async function getCurrentPlan(restaurantId: string) {
  const sub = await getCurrentSubscription(restaurantId);
  const key = (sub?.plan ?? "FREE") as PlanKey | string;
  return getSubscriptionPlanByKey(key);
}

export async function getEntitlements(restaurantId: string): Promise<Entitlements> {
  const [sub, config] = await Promise.all([
    getCurrentSubscription(restaurantId),
    getBillingConfig(),
  ]);
  const planKey = sub?.plan ?? "FREE";
  const plan = await getSubscriptionPlanByKey(planKey);
  const status = sub?.status ?? "ACTIVE";
  const now = Date.now();

  if (status === "TRIALING" && sub?.trialEnd && sub.trialEnd.getTime() < now) {
    return { restaurantId, subscription: sub, planKey: "FREE", plan: await getSubscriptionPlanByKey("FREE"), status: "EXPIRED", usable: false, reason: "expired" };
  }

  if (status === "PAST_DUE") {
    const end = sub?.currentPeriodEnd?.getTime() ?? now;
    const graceUntil = end + config.gracePeriodDays * 24 * 60 * 60 * 1000;
    if (now <= graceUntil) {
      return { restaurantId, subscription: sub, planKey, plan, status, usable: true, reason: "grace" };
    }
    return { restaurantId, subscription: sub, planKey: "FREE", plan: await getSubscriptionPlanByKey("FREE"), status: "UNPAID", usable: false, reason: "unpaid" };
  }

  if (status === "CANCELLED" && sub?.cancelAtPeriodEnd && sub.currentPeriodEnd && sub.currentPeriodEnd.getTime() > now) {
    return { restaurantId, subscription: sub, planKey, plan, status, usable: true };
  }

  const usable = ACCESS_STATUSES.has(status) && (status !== "CANCELLED" || Boolean(sub?.cancelAtPeriodEnd && sub.currentPeriodEnd && sub.currentPeriodEnd.getTime() > now));

  if (!usable) {
    const free = await getSubscriptionPlanByKey("FREE");
    return { restaurantId, subscription: sub, planKey: "FREE", plan: free, status, usable: false, reason: status === "EXPIRED" ? "expired" : "cancelled" };
  }

  return { restaurantId, subscription: sub, planKey, plan, status, usable: true };
}

export async function getPlanLimit(restaurantId: string, key: "products" | "categories" | "staff") {
  const entitlements = await getEntitlements(restaurantId);
  const plan = entitlements.plan;
  if (!plan) return null;
  if (key === "products") return plan.maxProducts;
  if (key === "categories") return plan.maxCategories ?? null;
  return plan.staffAccounts;
}

export async function hasFeature(restaurantId: string, featureKey: string) {
  const entitlements = await getEntitlements(restaurantId);
  const flag = await isFeatureEnabled(featureKey, entitlements.planKey);
  if (!flag.enabled) return false;

  const plan = entitlements.plan;
  if (!plan) return false;
  if (featureKey.includes("whatsapp") && !plan.whatsappOrdering) return false;
  if (featureKey.includes("analytics") && !plan.analytics) return false;
  if (featureKey.includes("customer") && !plan.customerDb) return false;
  if (featureKey.includes("branding") && !plan.customBranding) return false;
  return entitlements.usable;
}

export async function canUseFeature(restaurantId: string, featureKey: string) {
  const allowed = await hasFeature(restaurantId, featureKey);
  if (!allowed) {
    const entitlements = await getEntitlements(restaurantId);
    throw new FeatureLockedError(
      `Cette fonctionnalité est disponible sur un plan supérieur.`,
      entitlements.plan?.key,
    );
  }
  return true;
}

export async function canCreateProduct(restaurantId: string) {
  const limit = await getPlanLimit(restaurantId, "products");
  if (limit == null) return { allowed: true as const, limit: null, count: 0 };
  const count = await prisma.product.count({ where: { restaurantId } });
  return { allowed: count < limit, limit, count };
}

export async function canCreateCategory(restaurantId: string) {
  const limit = await getPlanLimit(restaurantId, "categories");
  if (limit == null) return { allowed: true as const, limit: null, count: 0 };
  const count = await prisma.category.count({ where: { restaurantId } });
  return { allowed: count < limit, limit, count };
}

export async function canAddStaff(restaurantId: string) {
  const limit = await getPlanLimit(restaurantId, "staff");
  if (limit == null) return { allowed: true as const, limit: null, count: 0 };
  const count = await prisma.restaurantMember.count({ where: { restaurantId } });
  return { allowed: count < limit, limit, count };
}

export async function assertCanCreateProduct(restaurantId: string) {
  const check = await canCreateProduct(restaurantId);
  if (!check.allowed) {
    throw new PlanLimitError(
      `Limite de produits atteinte (${check.count}/${check.limit}). Passez à un plan supérieur pour en ajouter davantage.`,
    );
  }
}

export async function assertCanCreateCategory(restaurantId: string) {
  const check = await canCreateCategory(restaurantId);
  if (!check.allowed) {
    throw new PlanLimitError(
      `Limite de catégories atteinte (${check.count}/${check.limit}). Passez à un plan supérieur.`,
    );
  }
}

export async function assertCanAddStaff(restaurantId: string) {
  const check = await canAddStaff(restaurantId);
  if (!check.allowed) {
    throw new PlanLimitError(
      `Limite de comptes équipe atteinte (${check.count}/${check.limit}).`,
    );
  }
}

export function planRank(key: string) {
  const index = (PLAN_ORDER as readonly string[]).indexOf(key);
  return index >= 0 ? index : 0;
}

export function limitLabel(value: number | null | undefined) {
  return value == null ? "Illimité" : String(value);
}
