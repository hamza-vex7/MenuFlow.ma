import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import {
  billingProviderInfo,
  cancelAtPeriodEnd,
  resumeSubscription,
  startCheckout,
  switchToFree,
} from "@/services/billing/service";
import {
  getSubscriptionPlans,
  plansToLegacyMap,
  subscriptionPriceLabel,
} from "@/services/pricing";
import { canCreateCategory, canCreateProduct, canAddStaff } from "@/services/entitlements";

const planSchema = z.object({
  plan: z.string().min(1),
  action: z.enum(["checkout", "cancel", "resume", "downgrade_free"]).optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const [productCount, catalogPlans, usage] = await Promise.all([
      prisma.product.count({ where: { restaurantId: restaurant.id } }),
      getSubscriptionPlans({ activeOnly: true }),
      Promise.all([
        canCreateProduct(restaurant.id),
        canCreateCategory(restaurant.id),
        canAddStaff(restaurant.id),
      ]),
    ]);

    const plans = plansToLegacyMap(catalogPlans);
    const sub = restaurant.subscription;
    const currentCatalog = catalogPlans.find((p) => p.key === (sub?.plan ?? "FREE"));
    const [products, categories, staff] = usage;

    return jsonOk({
      restaurant: { id: restaurant.id, name: restaurant.name, slug: restaurant.slug },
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
      usage: { products, categories, staff },
      billing: billingProviderInfo(),
      stripeConfigured: billingProviderInfo().provider === "stripe",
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

    const action = parsed.data.action ?? "checkout";
    if (action === "cancel") {
      const subscription = await cancelAtPeriodEnd(restaurant.id);
      return jsonOk({ subscription, notice: "L'annulation prendra effet à la fin de la période en cours." });
    }
    if (action === "resume") {
      const subscription = await resumeSubscription(restaurant.id);
      return jsonOk({ subscription, notice: "Votre abonnement a été repris." });
    }

    const planKey = parsed.data.plan.toUpperCase();
    if (planKey === "FREE" || action === "downgrade_free") {
      const result = await switchToFree(restaurant.id);
      return jsonOk(result);
    }

    const checkout = await startCheckout({
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      email: user.email,
      planKey,
    });
    return jsonOk(checkout);
  } catch (e) {
    return handleApiError(e);
  }
}
