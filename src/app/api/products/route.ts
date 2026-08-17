import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { productSchema } from "@/lib/validations";
import type { PlanKey } from "@/lib/constants";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { getSubscriptionPlanByKey } from "@/services/pricing";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const categoryId = req.nextUrl.searchParams.get("categoryId");
    const products = await prisma.product.findMany({
      where: {
        restaurantId: restaurant.id,
        ...(categoryId ? { categoryId } : {}),
      },
      include: { category: true, images: true, extras: { orderBy: { sortOrder: "asc" } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return jsonOk({ products });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const parsed = productSchema.safeParse(await req.json());
    if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "Données invalides", 400);

    const category = await prisma.category.findFirst({
      where: { id: parsed.data.categoryId, restaurantId: restaurant.id },
    });
    if (!category) return jsonError("Catégorie invalide.", 400);

    const planKey = (restaurant.subscription?.plan ?? "FREE") as PlanKey;
    const catalogPlan = await getSubscriptionPlanByKey(planKey);
    const limit = catalogPlan?.maxProducts ?? null;
    if (limit != null) {
      const count = await prisma.product.count({ where: { restaurantId: restaurant.id } });
      if (count >= limit) {
        return jsonError("Limite de produits atteinte pour votre plan. Passez à Pro.", 403, "PLAN_LIMIT");
      }
    }

    const { additionalImages, extras, ...rest } = parsed.data;
    const product = await prisma.product.create({
      data: {
        restaurantId: restaurant.id,
        categoryId: rest.categoryId,
        name: rest.name,
        description: rest.description || null,
        price: rest.price,
        imageUrl: rest.imageUrl || null,
        isAvailable: rest.isAvailable ?? true,
        isPopular: rest.isPopular ?? false,
        isFeatured: rest.isFeatured ?? false,
        isVegetarian: rest.isVegetarian ?? false,
        isSpicy: rest.isSpicy ?? false,
        isNew: rest.isNew ?? false,
        images: additionalImages?.length
          ? { create: additionalImages.map((url, i) => ({ url, sortOrder: i })) }
          : undefined,
        extras: extras?.length
          ? { create: extras.map((extra, i) => ({ name: extra.name, price: extra.price, sortOrder: i })) }
          : undefined,
      },
      include: { category: true, images: true, extras: { orderBy: { sortOrder: "asc" } } },
    });

    return jsonOk({ product }, { status: 201 });
  } catch (e) {
    return handleApiError(e);
  }
}
