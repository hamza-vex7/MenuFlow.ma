import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { isLocale } from "@/lib/i18n-locales";
import { upsertProductTranslation } from "@/services/catalog-i18n";

type Ctx = { params: Promise<{ id: string }> };

const CATALOG_LOCALES = ["en", "ar", "darija"] as const;

type TranslationInput = {
  locale: string;
  name: string;
  description?: string | null;
};

function parseTranslationBody(body: unknown): TranslationInput[] {
  const raw = Array.isArray(body) ? body : body && typeof body === "object" ? [body] : null;
  if (!raw?.length) return [];

  return raw.map((item) => {
    if (!item || typeof item !== "object") throw new Error("INVALID");
    const row = item as Record<string, unknown>;
    const locale = row.locale;
    const name = row.name;
    if (typeof locale !== "string" || !isLocale(locale) || locale === "fr") {
      throw new Error("INVALID_LOCALE");
    }
    if (!(CATALOG_LOCALES as readonly string[]).includes(locale)) {
      throw new Error("INVALID_LOCALE");
    }
    if (typeof name !== "string" || !name.trim()) throw new Error("INVALID_NAME");
    const description = row.description;
    return {
      locale,
      name,
      description: typeof description === "string" ? description : description == null ? null : undefined,
    };
  });
}

async function getOwnedProduct(id: string, restaurantId: string) {
  return prisma.product.findFirst({
    where: { id, restaurantId },
    select: { id: true },
  });
}

export async function GET(_req: NextRequest, ctx: Ctx) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);
    const { id } = await ctx.params;

    const product = await getOwnedProduct(id, restaurant.id);
    if (!product) return jsonError("Produit introuvable.", 404);

    const translations = await prisma.productTranslation.findMany({
      where: { productId: id },
      orderBy: { locale: "asc" },
    });

    return jsonOk({ translations });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);
    const { id } = await ctx.params;

    const product = await getOwnedProduct(id, restaurant.id);
    if (!product) return jsonError("Produit introuvable.", 404);

    let items: TranslationInput[];
    try {
      items = parseTranslationBody(await req.json());
    } catch {
      return jsonError("Données invalides.", 400);
    }
    if (!items.length) return jsonError("Aucune traduction fournie.", 400);

    await Promise.all(
      items.map((item) =>
        upsertProductTranslation({
          productId: id,
          locale: item.locale,
          name: item.name,
          description: item.description,
        }),
      ),
    );

    const translations = await prisma.productTranslation.findMany({
      where: { productId: id },
      orderBy: { locale: "asc" },
    });

    return jsonOk({ translations });
  } catch (e) {
    return handleApiError(e);
  }
}
