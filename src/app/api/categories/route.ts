import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { categorySchema } from "@/lib/validations";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { assertCanCreateCategory } from "@/services/entitlements";

export async function GET() {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const categories = await prisma.category.findMany({
      where: { restaurantId: restaurant.id },
      include: { _count: { select: { products: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return jsonOk({ categories });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const parsed = categorySchema.safeParse(await req.json());
    if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "Données invalides", 400);

    await assertCanCreateCategory(restaurant.id);

    const max = await prisma.category.aggregate({
      where: { restaurantId: restaurant.id },
      _max: { sortOrder: true },
    });

    const category = await prisma.category.create({
      data: {
        restaurantId: restaurant.id,
        name: parsed.data.name,
        description: parsed.data.description || null,
        imageUrl: parsed.data.imageUrl || null,
        isVisible: parsed.data.isVisible ?? true,
        sortOrder: (max._max.sortOrder ?? -1) + 1,
      },
    });

    return jsonOk({ category }, { status: 201 });
  } catch (e) {
    return handleApiError(e);
  }
}
