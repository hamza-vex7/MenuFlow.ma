import { NextRequest } from "next/server";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { prisma } from "@/lib/db/prisma";
import { formatPriceFromMinor } from "@/lib/money";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const id = req.nextUrl.searchParams.get("id");
    if (!id) return jsonError("Session de paiement introuvable.", 400);

    const checkout = await prisma.billingCheckoutSession.findFirst({
      where: {
        restaurantId: restaurant.id,
        OR: [{ id }, { providerSessionId: id }],
      },
      include: { plan: true },
    });
    if (!checkout) return jsonError("Session de paiement introuvable.", 404);

    const subscription = await prisma.subscription.findUnique({
      where: { restaurantId: restaurant.id },
    });

    return jsonOk({
      checkout: {
        id: checkout.id,
        status: checkout.status,
        planKey: checkout.planKey,
        planName: checkout.plan.name,
        amountMinor: checkout.amountMinor,
        amountLabel: formatPriceFromMinor(checkout.amountMinor, checkout.currency, {
          interval: checkout.billingInterval,
        }),
        currency: checkout.currency,
        billingInterval: checkout.billingInterval,
        provider: checkout.provider,
      },
      restaurant: { name: restaurant.name, slug: restaurant.slug },
      subscription: subscription
        ? { plan: subscription.plan, status: subscription.status }
        : null,
    });
  } catch (e) {
    return handleApiError(e);
  }
}
