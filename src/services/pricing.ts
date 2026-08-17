import type { SubscriptionPlan, SubscriptionPlanDef } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { DEFAULT_PLAN_CATALOG, PLAN_ORDER, type PlanKey } from "@/lib/constants";
import {
  billingIntervalLabel,
  formatPrice,
  formatPriceFromMinor,
  isSupportedBillingInterval,
  isSupportedCurrency,
  majorToMinor,
  minorToMajor,
} from "@/lib/money";

export type PublicPlan = {
  id: string;
  key: PlanKey;
  slug: string;
  name: string;
  label: string;
  tagline: string;
  description: string;
  price: number;
  priceMinor: number;
  currency: string;
  billingInterval: string;
  priceLabel: string;
  features: string[];
  maxProducts: number | null;
  whatsappOrdering: boolean;
  analytics: boolean;
  customBranding: boolean;
  customerDb: boolean;
  staffAccounts: number;
  paymentProvider: string | null;
  paymentProviderPriceId: string | null;
  isActive: boolean;
  displayOrder: number;
  updatedAt: string;
};

export type UpdateSubscriptionPlanInput = {
  name?: string;
  slug?: string;
  tagline?: string;
  description?: string;
  price?: number;
  currency?: string;
  billingInterval?: string;
  features?: string[];
  maxProducts?: number | null;
  whatsappOrdering?: boolean;
  analytics?: boolean;
  customBranding?: boolean;
  customerDb?: boolean;
  staffAccounts?: number;
  paymentProvider?: string | null;
  paymentProviderPriceId?: string | null;
  isActive?: boolean;
  displayOrder?: number;
};

type CacheEntry = { at: number; plans: PublicPlan[] };

let plansCache: CacheEntry | null = null;
const CACHE_TTL_MS = 5_000;

export function invalidatePricingCache() {
  plansCache = null;
}

function parseFeatures(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

function toPublicPlan(row: SubscriptionPlanDef): PublicPlan {
  const price = minorToMajor(row.priceMinor);
  return {
    id: row.id,
    key: row.key as PlanKey,
    slug: row.slug,
    name: row.name,
    label: row.name,
    tagline: row.tagline,
    description: row.description,
    price,
    priceMinor: row.priceMinor,
    currency: row.currency,
    billingInterval: row.billingInterval,
    priceLabel: formatPrice(price, row.currency, {
      interval: row.billingInterval,
      freeLabel: "Gratuit",
    }),
    features: parseFeatures(row.featuresJson),
    maxProducts: row.maxProducts,
    whatsappOrdering: row.whatsappOrdering,
    analytics: row.analytics,
    customBranding: row.customBranding,
    customerDb: row.customerDb,
    staffAccounts: row.staffAccounts,
    paymentProvider: row.paymentProvider,
    paymentProviderPriceId: row.paymentProviderPriceId,
    isActive: row.isActive,
    displayOrder: row.displayOrder,
    updatedAt: row.updatedAt.toISOString(),
  };
}

/** Ensures Free / Pro / Business exist with seed defaults (idempotent). */
export async function ensureDefaultPlans() {
  for (const key of PLAN_ORDER) {
    const defaults = DEFAULT_PLAN_CATALOG[key];
    await prisma.subscriptionPlanDef.upsert({
      where: { key },
      create: {
        key,
        slug: defaults.slug,
        name: defaults.name,
        tagline: defaults.tagline,
        description: defaults.description,
        priceMinor: majorToMinor(defaults.priceMajor),
        currency: defaults.currency,
        billingInterval: defaults.billingInterval,
        featuresJson: JSON.stringify(defaults.features),
        maxProducts: defaults.maxProducts,
        whatsappOrdering: defaults.whatsappOrdering,
        analytics: defaults.analytics,
        customBranding: defaults.customBranding,
        customerDb: defaults.customerDb,
        staffAccounts: defaults.staffAccounts,
        isActive: true,
        displayOrder: defaults.displayOrder,
      },
      update: {},
    });
  }
}

async function loadPlansFromDb(activeOnly: boolean): Promise<PublicPlan[]> {
  await ensureDefaultPlans();
  const rows = await prisma.subscriptionPlanDef.findMany({
    where: activeOnly ? { isActive: true } : undefined,
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });
  return rows.map(toPublicPlan);
}

export async function getSubscriptionPlans(options?: {
  activeOnly?: boolean;
  bypassCache?: boolean;
}): Promise<PublicPlan[]> {
  const activeOnly = options?.activeOnly ?? true;
  const bypassCache = options?.bypassCache ?? false;

  if (!bypassCache && activeOnly && plansCache && Date.now() - plansCache.at < CACHE_TTL_MS) {
    return plansCache.plans;
  }

  const plans = await loadPlansFromDb(activeOnly);
  if (activeOnly) {
    plansCache = { at: Date.now(), plans };
  }
  return plans;
}

export async function getSubscriptionPlan(
  slugOrKey: string,
  options?: { activeOnly?: boolean },
): Promise<PublicPlan | null> {
  const plans = await getSubscriptionPlans({
    activeOnly: options?.activeOnly ?? false,
    bypassCache: true,
  });
  const needle = slugOrKey.toLowerCase();
  return (
    plans.find((p) => p.slug === needle || p.key.toLowerCase() === needle) ?? null
  );
}

export async function getSubscriptionPlanByKey(key: PlanKey | SubscriptionPlan) {
  return getSubscriptionPlan(key, { activeOnly: false });
}

/** Snapshot fields to lock onto a restaurant subscription at signup/upgrade. */
export async function getPlanBillingSnapshot(key: PlanKey | SubscriptionPlan) {
  const plan = await getSubscriptionPlanByKey(key);
  if (!plan) {
    return {
      priceMinor: 0,
      currency: "MAD",
      billingInterval: "month",
    };
  }
  return {
    priceMinor: plan.priceMinor,
    currency: plan.currency,
    billingInterval: plan.billingInterval,
  };
}

export function validatePlanUpdate(input: UpdateSubscriptionPlanInput) {
  const errors: string[] = [];

  if (input.price !== undefined) {
    if (typeof input.price !== "number" || Number.isNaN(input.price)) {
      errors.push("Le prix doit être un nombre.");
    } else if (input.price < 0) {
      errors.push("Le prix doit être supérieur ou égal à 0.");
    }
  }

  if (input.currency !== undefined && !isSupportedCurrency(input.currency)) {
    errors.push("Devise invalide. Utilisez MAD, EUR ou USD.");
  }

  if (input.billingInterval !== undefined && !isSupportedBillingInterval(input.billingInterval)) {
    errors.push("Intervalle de facturation invalide. Utilisez month ou year.");
  }

  if (input.slug !== undefined) {
    const slug = input.slug.trim().toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      errors.push("Le slug doit contenir uniquement des lettres minuscules, chiffres et tirets.");
    }
  }

  if (input.name !== undefined && !input.name.trim()) {
    errors.push("Le nom du plan est requis.");
  }

  if (input.features !== undefined && !Array.isArray(input.features)) {
    errors.push("Les fonctionnalités doivent être une liste.");
  }

  if (input.staffAccounts !== undefined && (input.staffAccounts < 1 || !Number.isInteger(input.staffAccounts))) {
    errors.push("Le nombre de comptes équipe doit être un entier ≥ 1.");
  }

  if (input.maxProducts !== undefined && input.maxProducts !== null) {
    if (!Number.isInteger(input.maxProducts) || input.maxProducts < 0) {
      errors.push("La limite de produits doit être un entier ≥ 0, ou null pour illimité.");
    }
  }

  return errors;
}

export async function updateSubscriptionPlan(
  idOrSlug: string,
  input: UpdateSubscriptionPlanInput,
  adminUserId?: string | null,
) {
  const errors = validatePlanUpdate(input);
  if (errors.length) {
    return { ok: false as const, errors };
  }

  const existing =
    (await prisma.subscriptionPlanDef.findUnique({ where: { id: idOrSlug } })) ??
    (await prisma.subscriptionPlanDef.findUnique({ where: { slug: idOrSlug } }));

  if (!existing) {
    return { ok: false as const, errors: ["Plan introuvable."] };
  }

  if (input.slug) {
    const slug = input.slug.trim().toLowerCase();
    const clash = await prisma.subscriptionPlanDef.findFirst({
      where: { slug, NOT: { id: existing.id } },
    });
    if (clash) {
      return { ok: false as const, errors: ["Ce slug est déjà utilisé."] };
    }
  }

  const nextPriceMinor =
    input.price !== undefined ? majorToMinor(input.price) : existing.priceMinor;
  const priceChanged = nextPriceMinor !== existing.priceMinor;

  // If the catalog price changes, clear the provider price ID so checkout cannot
  // silently charge a stale Stripe price. Admin can set a new ID after syncing.
  const nextProviderPriceId = priceChanged
    ? input.paymentProviderPriceId !== undefined
      ? input.paymentProviderPriceId
      : null
    : input.paymentProviderPriceId !== undefined
      ? input.paymentProviderPriceId
      : existing.paymentProviderPriceId;

  const nextFeatures =
    input.features !== undefined ? input.features.map((f) => f.trim()).filter(Boolean) : null;
  const nextFeaturesJson = nextFeatures ? JSON.stringify(nextFeatures) : existing.featuresJson;

  const updated = await prisma.$transaction(async (tx) => {
    const plan = await tx.subscriptionPlanDef.update({
      where: { id: existing.id },
      data: {
        name: input.name?.trim() ?? undefined,
        slug: input.slug?.trim().toLowerCase() ?? undefined,
        tagline: input.tagline ?? undefined,
        description: input.description ?? undefined,
        priceMinor: nextPriceMinor,
        currency: input.currency?.toUpperCase() ?? undefined,
        billingInterval: input.billingInterval ?? undefined,
        featuresJson: nextFeaturesJson,
        maxProducts: input.maxProducts === undefined ? undefined : input.maxProducts,
        whatsappOrdering: input.whatsappOrdering,
        analytics: input.analytics,
        customBranding: input.customBranding,
        customerDb: input.customerDb,
        staffAccounts: input.staffAccounts,
        paymentProvider: input.paymentProvider === undefined ? undefined : input.paymentProvider,
        paymentProviderPriceId: nextProviderPriceId,
        isActive: input.isActive,
        displayOrder: input.displayOrder,
      },
    });

    await tx.pricingChangeLog.create({
      data: {
        planId: plan.id,
        adminUserId: adminUserId ?? null,
        oldPriceMinor: existing.priceMinor,
        newPriceMinor: plan.priceMinor,
        oldFeatures: existing.featuresJson,
        newFeatures: plan.featuresJson,
        snapshotJson: JSON.stringify({
          before: toPublicPlan(existing),
          after: toPublicPlan(plan),
          stripePriceCleared: priceChanged && existing.paymentProviderPriceId && !nextProviderPriceId,
        }),
      },
    });

    return plan;
  });

  invalidatePricingCache();
  return {
    ok: true as const,
    plan: toPublicPlan(updated),
    stripePriceCleared: Boolean(
      priceChanged && existing.paymentProviderPriceId && !nextProviderPriceId,
    ),
  };
}

export async function getPricingChangeHistory(limit = 50) {
  return prisma.pricingChangeLog.findMany({
    include: { plan: { select: { name: true, slug: true, key: true } } },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

/** Effective billed amount for an existing subscription (locked terms). */
export function subscriptionPriceLabel(sub: {
  priceMinor: number | null;
  currency?: string | null;
  billingInterval?: string | null;
  plan: PlanKey | SubscriptionPlan;
}, catalogFallback?: PublicPlan | null) {
  const currency = sub.currency ?? catalogFallback?.currency ?? "MAD";
  const interval = sub.billingInterval ?? catalogFallback?.billingInterval ?? "month";
  if (sub.priceMinor != null) {
    return formatPriceFromMinor(sub.priceMinor, currency, {
      interval,
      freeLabel: "Gratuit",
    });
  }
  if (catalogFallback) return catalogFallback.priceLabel;
  return formatPrice(0, currency, { interval, freeLabel: "Gratuit" });
}

export function plansToLegacyMap(plans: PublicPlan[]) {
  const map = {} as Record<
    PlanKey,
    {
      maxProducts: number;
      whatsappOrdering: boolean;
      analytics: boolean;
      customBranding: boolean;
      customerDb: boolean;
      staffAccounts: number;
      price: number;
      label: string;
      tagline: string;
      features: string[];
      currency: string;
      billingInterval: string;
      priceLabel: string;
      slug: string;
    }
  >;

  for (const key of PLAN_ORDER) {
    const plan = plans.find((p) => p.key === key);
    const defaults = DEFAULT_PLAN_CATALOG[key];
    const rawMax = plan ? plan.maxProducts : defaults.maxProducts;
    map[key] = {
      maxProducts: rawMax == null ? Number.POSITIVE_INFINITY : rawMax,
      whatsappOrdering: plan?.whatsappOrdering ?? defaults.whatsappOrdering,
      analytics: plan?.analytics ?? defaults.analytics,
      customBranding: plan?.customBranding ?? defaults.customBranding,
      customerDb: plan?.customerDb ?? defaults.customerDb,
      staffAccounts: plan?.staffAccounts ?? defaults.staffAccounts,
      price: plan?.price ?? defaults.priceMajor,
      label: plan?.name ?? defaults.name,
      tagline: plan?.tagline ?? defaults.tagline,
      features: plan?.features ?? defaults.features,
      currency: plan?.currency ?? defaults.currency,
      billingInterval: plan?.billingInterval ?? defaults.billingInterval,
      priceLabel:
        plan?.priceLabel ??
        formatPrice(defaults.priceMajor, defaults.currency, {
          interval: defaults.billingInterval,
          freeLabel: "Gratuit",
        }),
      slug: plan?.slug ?? defaults.slug,
    };
  }

  return map;
}

export { formatPrice, formatPriceFromMinor, billingIntervalLabel, minorToMajor, majorToMinor };
