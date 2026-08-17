import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { createCheckoutSession, isStripeConfigured } from "@/services/billing";
import {
  getPlanBillingSnapshot,
  getSubscriptionPlans,
  plansToLegacyMap,
  subscriptionPriceLabel,
} from "@/services/pricing";

const planSchema = z.object({ plan: z.enum(["FREE", "PRO", "BUSINESS"]) });

const CYCLE_MS = 30 * 24 * 60 * 60 * 1000;

export async function GET() {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const [productCount, catalogPlans] = await Promise.all([
      prisma.product.count({ where: { restaurantId: restaurant.id } }),
      getSubscriptionPlans({ activeOnly: true }),
    ]);

    const plans = plansToLegacyMap(catalogPlans);
    const sub = restaurant.subscription;
    const currentCatalog = catalogPlans.find((p) => p.key === (sub?.plan ?? "FREE"));

    return jsonOk({
      subscription: sub
        ? {
            ...sub,
            priceLabel: subscriptionPriceLabel(sub, currentCatalog),
            catalogPriceLabel: currentCatalog?.priceLabel ?? null,
          }
        : null,
      plans,
      catalog: catalogPlans,
      productCount,
      stripeConfigured: isStripeConfigured(),
    });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const parsed = planSchema.safeParse(await req.json());
    if (!parsed.success) return jsonError("Plan invalide.", 400);
    const { plan } = parsed.data;

    // Price is never taken from the client — only the plan slug/key.
    const billing = await getPlanBillingSnapshot(plan);

    if (plan === "FREE") {
      const subscription = await prisma.subscription.upsert({
        where: { restaurantId: restaurant.id },
        create: {
          restaurantId: restaurant.id,
          plan: "FREE",
          status: "ACTIVE",
          priceMinor: billing.priceMinor,
          currency: billing.currency,
          billingInterval: billing.billingInterval,
        },
        update: {
          plan: "FREE",
          status: "ACTIVE",
          stripeSubId: null,
          priceMinor: billing.priceMinor,
          currency: billing.currency,
          billingInterval: billing.billingInterval,
        },
      });
      return jsonOk({ subscription, notice: "Vous êtes passé au plan Free." });
    }

    if (isStripeConfigured()) {
      const session = await createCheckoutSession({
        plan,
        restaurantId: restaurant.id,
        email: user.email,
      });
      return jsonOk({ checkoutUrl: session.url });
    }

    // Without Stripe credentials the plan is applied locally so the product stays
    // testable end to end; the webhook takes over once STRIPE_SECRET_KEY is set.
    const subscription = await prisma.subscription.upsert({
      where: { restaurantId: restaurant.id },
      create: {
        restaurantId: restaurant.id,
        plan,
        status: "ACTIVE",
        startDate: new Date(),
        renewalDate: new Date(Date.now() + CYCLE_MS),
        priceMinor: billing.priceMinor,
        currency: billing.currency,
        billingInterval: billing.billingInterval,
      },
      update: {
        plan,
        status: "ACTIVE",
        renewalDate: new Date(Date.now() + CYCLE_MS),
        priceMinor: billing.priceMinor,
        currency: billing.currency,
        billingInterval: billing.billingInterval,
      },
    });

    return jsonOk({
      subscription,
      notice:
        "Plan activé en mode test (aucun paiement). Renseignez STRIPE_SECRET_KEY pour facturer réellement.",
    });
  } catch (e) {
    return handleApiError(e);
  }
}
