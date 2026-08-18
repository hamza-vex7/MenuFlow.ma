import { prisma } from "@/lib/db/prisma";
import { resolveLocale, type Locale } from "@/lib/i18n-locales";

/**
 * Restaurant catalog translations (products & categories).
 * Base name/description on the model remain the French (or primary) source;
 * localized rows live in product_translations / category_translations.
 */

export async function upsertProductTranslation(input: {
  productId: string;
  locale: string;
  name: string;
  description?: string | null;
}) {
  const locale = resolveLocale(input.locale);
  return prisma.productTranslation.upsert({
    where: { productId_locale: { productId: input.productId, locale } },
    create: {
      productId: input.productId,
      locale,
      name: input.name.trim(),
      description: input.description?.trim() || null,
    },
    update: {
      name: input.name.trim(),
      description: input.description?.trim() || null,
    },
  });
}

export async function upsertCategoryTranslation(input: {
  categoryId: string;
  locale: string;
  name: string;
  description?: string | null;
}) {
  const locale = resolveLocale(input.locale);
  return prisma.categoryTranslation.upsert({
    where: { categoryId_locale: { categoryId: input.categoryId, locale } },
    create: {
      categoryId: input.categoryId,
      locale,
      name: input.name.trim(),
      description: input.description?.trim() || null,
    },
    update: {
      name: input.name.trim(),
      description: input.description?.trim() || null,
    },
  });
}

export type CatalogTranslation = {
  locale: string;
  name: string | null;
  description?: string | null;
};

/**
 * Resolution order per locale, ending at the base (French) database columns.
 * Darija falls back to Arabic before French so Arabic-script menus stay
 * readable when only part of the catalog is translated.
 */
const LOCALE_FALLBACKS: Record<Locale, string[]> = {
  fr: ["fr"],
  en: ["en", "fr"],
  ar: ["ar", "fr"],
  darija: ["darija", "ar", "fr"],
};

export function pickLocalizedName(
  base: { name?: string | null; description?: string | null },
  translations: CatalogTranslation[] | undefined | null,
  locale: Locale,
): { name: string; description: string | null } {
  const baseName = base?.name?.trim() || "";
  const baseDescription = base?.description?.trim() || null;

  const rows = Array.isArray(translations) ? translations : [];
  const chain = LOCALE_FALLBACKS[locale] ?? LOCALE_FALLBACKS.fr;

  let name = "";
  let description: string | null = null;

  // Name and description resolve independently so a translated name is not
  // discarded because that row happens to have an empty description.
  for (const code of chain) {
    const row = rows.find((t) => t?.locale === code);
    if (!row) continue;
    if (!name) name = row.name?.trim() || "";
    if (!description) description = row.description?.trim() || null;
    if (name && description) break;
  }

  return {
    name: name || baseName,
    description: description || baseDescription,
  };
}

export async function getProductsForLocale(restaurantId: string, locale: Locale) {
  const products = await prisma.product.findMany({
    where: { restaurantId },
    include: { translations: true, category: { include: { translations: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return products.map((product) => {
    const localized = pickLocalizedName(product, product.translations, locale);
    const category = product.category
      ? {
          ...product.category,
          ...pickLocalizedName(product.category, product.category.translations, locale),
        }
      : null;
    return { ...product, ...localized, category };
  });
}

export async function getCategoriesForLocale(restaurantId: string, locale: Locale) {
  const categories = await prisma.category.findMany({
    where: { restaurantId },
    include: { translations: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return categories.map((category) => ({
    ...category,
    ...pickLocalizedName(category, category.translations, locale),
  }));
}
