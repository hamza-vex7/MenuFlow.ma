import type { SubscriptionPlan } from "@prisma/client";

/**
 * Plan keys used across the app. Catalog prices/features live in the database
 * (`subscription_plans`) — do not hardcode subscription prices here.
 */
export const PLAN_ORDER = ["FREE", "PRO", "BUSINESS"] as const;
export type PlanKey = (typeof PLAN_ORDER)[number];
export const PLAN_RANK: Record<PlanKey, number> = { FREE: 0, PRO: 1, BUSINESS: 2 };

export function isPlanKey(value: string): value is PlanKey {
  return (PLAN_ORDER as readonly string[]).includes(value);
}

/** Seed defaults only — runtime pricing is loaded via `services/pricing`. */
export const DEFAULT_PLAN_CATALOG: Record<
  PlanKey,
  {
    slug: string;
    name: string;
    tagline: string;
    description: string;
    priceMajor: number;
    currency: string;
    billingInterval: string;
    features: string[];
    maxProducts: number | null;
    maxCategories: number | null;
    whatsappOrdering: boolean;
    analytics: boolean;
    customBranding: boolean;
    customerDb: boolean;
    staffAccounts: number;
    displayOrder: number;
  }
> = {
  FREE: {
    slug: "free",
    name: "Free",
    tagline: "Pour tester MenuFlow",
    description: "Idéal pour découvrir MenuFlow avec un menu digital limité.",
    priceMajor: 0,
    currency: "MAD",
    billingInterval: "month",
    features: ["Menu digital", "QR code", "Personnalisation de base"],
    maxProducts: 20,
    maxCategories: 5,
    whatsappOrdering: false,
    analytics: false,
    customBranding: false,
    customerDb: false,
    staffAccounts: 1,
    displayOrder: 0,
  },
  PRO: {
    slug: "pro",
    name: "Pro",
    tagline: "Le plus choisi par les restaurants",
    description: "Commandes WhatsApp, analytics et branding pour un restaurant en croissance.",
    priceMajor: 99,
    currency: "MAD",
    billingInterval: "month",
    features: [
      "Tout le plan Free",
      "Commandes WhatsApp",
      "Analytics",
      "Base clients",
      "Branding personnalisé",
    ],
    maxProducts: null,
    maxCategories: null,
    whatsappOrdering: true,
    analytics: true,
    customBranding: true,
    customerDb: true,
    staffAccounts: 3,
    displayOrder: 1,
  },
  BUSINESS: {
    slug: "business",
    name: "Business",
    tagline: "Pour les groupes et franchises",
    description: "Tout le plan Pro avec plus de comptes équipe et un support prioritaire.",
    priceMajor: 149,
    currency: "MAD",
    billingInterval: "month",
    features: [
      "Tout le plan Pro",
      "Analytics avancées",
      "Plusieurs comptes équipe",
      "Support prioritaire",
    ],
    maxProducts: null,
    maxCategories: null,
    whatsappOrdering: true,
    analytics: true,
    customBranding: true,
    customerDb: true,
    staffAccounts: 10,
    displayOrder: 2,
  },
};

export type PlanCatalogKey = SubscriptionPlan;

export const DEFAULT_OPENING_HOURS = {
  monday: { open: true, from: "09:00", to: "22:00" },
  tuesday: { open: true, from: "09:00", to: "22:00" },
  wednesday: { open: true, from: "09:00", to: "22:00" },
  thursday: { open: true, from: "09:00", to: "22:00" },
  friday: { open: true, from: "09:00", to: "23:00" },
  saturday: { open: true, from: "10:00", to: "23:00" },
  sunday: { open: false, from: "10:00", to: "22:00" },
};

export function parseOpeningHours(raw: string) {
  try {
    return { ...DEFAULT_OPENING_HOURS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_OPENING_HOURS;
  }
}
