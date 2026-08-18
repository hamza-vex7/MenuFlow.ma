import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { canUseFeature } from "@/services/entitlements";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    await canUseFeature(restaurant.id, "feature.customers");

    const id = req.nextUrl.searchParams.get("id");
    if (id) {
      const customer = await prisma.customer.findFirst({
        where: { id, restaurantId: restaurant.id },
        include: {
          orders: {
            include: { items: true },
            orderBy: { createdAt: "desc" },
          },
        },
      });
      if (!customer) return jsonError("Client introuvable.", 404);

      const favorites = new Map<string, number>();
      for (const order of customer.orders) {
        for (const item of order.items) {
          favorites.set(item.productName, (favorites.get(item.productName) || 0) + item.quantity);
        }
      }
      const favoriteProducts = Array.from(favorites.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, qty]) => ({ name, qty }));

      return jsonOk({ customer, favoriteProducts });
    }

    const customers = await prisma.customer.findMany({
      where: { restaurantId: restaurant.id },
      orderBy: { lastOrderAt: "desc" },
    });
    return jsonOk({ customers });
  } catch (e) {
    return handleApiError(e);
  }
}
