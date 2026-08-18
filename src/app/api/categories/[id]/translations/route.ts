import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { isLocale } from "@/lib/i18n-locales";
import { upsertCategoryTranslation } from "@/services/catalog-i18n";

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

async function getOwnedCategory(id: string, restaurantId: string) {
  return prisma.category.findFirst({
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

    const category = await getOwnedCategory(id, restaurant.id);
    if (!category) return jsonError("Catégorie introuvable.", 404);

    const translations = await prisma.categoryTranslation.findMany({
      where: { categoryId: id },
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

    const category = await getOwnedCategory(id, restaurant.id);
    if (!category) return jsonError("Catégorie introuvable.", 404);

    let items: TranslationInput[];
    try {
      items = parseTranslationBody(await req.json());
    } catch {
      return jsonError("Données invalides.", 400);
    }
    if (!items.length) return jsonError("Aucune traduction fournie.", 400);

    await Promise.all(
      items.map((item) =>
        upsertCategoryTranslation({
          categoryId: id,
          locale: item.locale,
          name: item.name,
          description: item.description,
        }),
      ),
    );

    const translations = await prisma.categoryTranslation.findMany({
      where: { categoryId: id },
      orderBy: { locale: "asc" },
    });

    return jsonOk({ translations });
  } catch (e) {
    return handleApiError(e);
  }
}
