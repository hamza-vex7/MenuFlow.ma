import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { categorySchema } from "@/lib/validations";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);
    const { id } = await ctx.params;

    const existing = await prisma.category.findFirst({
      where: { id, restaurantId: restaurant.id },
    });
    if (!existing) return jsonError("Catégorie introuvable.", 404);

    const body = await req.json();
    const parsed = categorySchema.partial().safeParse(body);
    if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "Données invalides", 400);

    const category = await prisma.category.update({
      where: { id },
      data: {
        ...parsed.data,
        description: parsed.data.description === undefined ? undefined : parsed.data.description,
        imageUrl: parsed.data.imageUrl === undefined ? undefined : parsed.data.imageUrl,
      },
    });

    return jsonOk({ category });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);
    const { id } = await ctx.params;

    const existing = await prisma.category.findFirst({
      where: { id, restaurantId: restaurant.id },
    });
    if (!existing) return jsonError("Catégorie introuvable.", 404);

    await prisma.category.delete({ where: { id } });
    return jsonOk({ ok: true });
  } catch (e) {
    return handleApiError(e);
  }
}
