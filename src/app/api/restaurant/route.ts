import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { restaurantSchema } from "@/lib/validations";
import { createUniqueSlug } from "@/services/restaurants";
import { absoluteUrl } from "@/lib/utils";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";

export async function GET() {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);
    return jsonOk({ restaurant });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const body = await req.json();
    const parsed = restaurantSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Données invalides", 400);
    }

    const data = parsed.data;
    let slug = restaurant.slug;
    if (data.name && data.name !== restaurant.name) {
      slug = await createUniqueSlug(data.name);
    }

    const updated = await prisma.restaurant.update({
      where: { id: restaurant.id },
      data: {
        name: data.name ?? restaurant.name,
        slug,
        description: data.description ?? undefined,
        address: data.address ?? undefined,
        city: data.city ?? undefined,
        phone: data.phone ?? undefined,
        whatsapp: data.whatsapp ?? undefined,
        logoUrl: data.logoUrl === undefined ? undefined : data.logoUrl,
        coverUrl: data.coverUrl === undefined ? undefined : data.coverUrl,
        primaryColor: data.primaryColor,
        menuTheme: data.menuTheme,
        currency: data.currency,
        language: data.language,
        taxRate: data.taxRate,
        serviceCharge: data.serviceCharge,
        openingHours: data.openingHours ? JSON.stringify(data.openingHours) : undefined,
        onboardingDone: data.onboardingDone,
      },
    });

    await prisma.qrCode.updateMany({
      where: { restaurantId: restaurant.id },
      data: { menuUrl: absoluteUrl(`/menu/${updated.slug}`) },
    });

    return jsonOk({ restaurant: updated });
  } catch (e) {
    return handleApiError(e);
  }
}
