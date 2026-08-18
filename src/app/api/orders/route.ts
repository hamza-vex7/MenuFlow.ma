import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import type { OrderStatus } from "@prisma/client";
import { canUseFeature } from "@/services/entitlements";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    await canUseFeature(restaurant.id, "feature.orders");

    const status = req.nextUrl.searchParams.get("status");
    const orders = await prisma.order.findMany({
      where: {
        restaurantId: restaurant.id,
        ...(status && status !== "ALL" ? { status: status as OrderStatus } : {}),
      },
      include: { items: true, customer: true },
      orderBy: { createdAt: "desc" },
    });
    return jsonOk({ orders });
  } catch (e) {
    return handleApiError(e);
  }
}
