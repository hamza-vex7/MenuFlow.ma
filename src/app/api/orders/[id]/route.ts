import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { z } from "zod";

type Ctx = { params: Promise<{ id: string }> };

const statusSchema = z.object({
  status: z.enum(["NEW", "PREPARING", "READY", "COMPLETED", "CANCELLED"]),
});

export async function GET(_req: NextRequest, ctx: Ctx) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);
    const { id } = await ctx.params;

    const order = await prisma.order.findFirst({
      where: { id, restaurantId: restaurant.id },
      include: { items: true, customer: true },
    });
    if (!order) return jsonError("Commande introuvable.", 404);
    return jsonOk({ order });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);
    const { id } = await ctx.params;

    const existing = await prisma.order.findFirst({
      where: { id, restaurantId: restaurant.id },
    });
    if (!existing) return jsonError("Commande introuvable.", 404);

    const parsed = statusSchema.safeParse(await req.json());
    if (!parsed.success) return jsonError("Statut invalide.", 400);

    const order = await prisma.order.update({
      where: { id },
      data: { status: parsed.data.status },
      include: { items: true },
    });
    return jsonOk({ order });
  } catch (e) {
    return handleApiError(e);
  }
}
