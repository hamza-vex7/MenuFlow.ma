import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { productSchema } from "@/lib/validations";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);
    const { id } = await ctx.params;

    const existing = await prisma.product.findFirst({
      where: { id, restaurantId: restaurant.id },
    });
    if (!existing) return jsonError("Produit introuvable.", 404);

    const parsed = productSchema.partial().safeParse(await req.json());
    if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "Données invalides", 400);

    if (parsed.data.categoryId) {
      const category = await prisma.category.findFirst({
        where: { id: parsed.data.categoryId, restaurantId: restaurant.id },
      });
      if (!category) return jsonError("Catégorie invalide.", 400);
    }

    const { additionalImages, extras, ...rest } = parsed.data;
    await prisma.product.update({
      where: { id },
      data: {
        ...rest,
        description: rest.description === undefined ? undefined : rest.description,
        imageUrl: rest.imageUrl === undefined ? undefined : rest.imageUrl,
      },
    });

    if (additionalImages) {
      await prisma.productImage.deleteMany({ where: { productId: id } });
      if (additionalImages.length) {
        await prisma.productImage.createMany({
          data: additionalImages.map((url, i) => ({ productId: id, url, sortOrder: i })),
        });
      }
    }

    if (extras) {
      await prisma.productExtra.deleteMany({ where: { productId: id } });
      if (extras.length) {
        await prisma.productExtra.createMany({
          data: extras.map((extra, i) => ({
            productId: id,
            name: extra.name,
            price: extra.price,
            sortOrder: i,
          })),
        });
      }
    }

    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: true, images: true, extras: { orderBy: { sortOrder: "asc" } } },
    });

    return jsonOk({ product });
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

    const existing = await prisma.product.findFirst({
      where: { id, restaurantId: restaurant.id },
    });
    if (!existing) return jsonError("Produit introuvable.", 404);

    await prisma.product.delete({ where: { id } });
    return jsonOk({ ok: true });
  } catch (e) {
    return handleApiError(e);
  }
}
