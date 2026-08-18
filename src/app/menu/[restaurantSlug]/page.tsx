import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { PublicMenuClient } from "@/components/menu/public-menu-client";
import { getOpenStatus } from "@/lib/hours";
import { absoluteUrl } from "@/lib/utils";
import { LOCALE_COOKIE, resolveLocale, type Locale } from "@/lib/i18n-locales";
import { pickLocalizedName, type CatalogTranslation } from "@/services/catalog-i18n";

type Props = { params: Promise<{ restaurantSlug: string }> };

export const revalidate = 0;

const RESTAURANT_FIELDS = {
  id: true,
  name: true,
  slug: true,
  description: true,
  address: true,
  city: true,
  phone: true,
  whatsapp: true,
  logoUrl: true,
  coverUrl: true,
  primaryColor: true,
  menuTheme: true,
  currency: true,
  taxRate: true,
  serviceCharge: true,
  openingHours: true,
} as const;

const PRODUCT_FIELDS = {
  id: true,
  name: true,
  description: true,
  price: true,
  imageUrl: true,
  isAvailable: true,
  isPopular: true,
  isFeatured: true,
  isVegetarian: true,
  isSpicy: true,
  isNew: true,
  extras: {
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, price: true },
  },
} as const;

const TRANSLATION_SELECT = {
  select: { locale: true, name: true, description: true },
} as const;

type MenuProduct = {
  id: string;
  name: string | null;
  description: string | null;
  price: number | null;
  imageUrl: string | null;
  isAvailable: boolean;
  isPopular: boolean;
  isFeatured: boolean;
  isVegetarian: boolean;
  isSpicy: boolean;
  isNew: boolean;
  extras: { id: string; name: string; price: number | null }[];
  translations?: CatalogTranslation[];
};

type MenuCategory = {
  id: string;
  name: string | null;
  description: string | null;
  products: MenuProduct[];
  translations?: CatalogTranslation[];
};

type MenuRestaurant = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  address: string | null;
  city: string | null;
  phone: string | null;
  whatsapp: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  primaryColor: string | null;
  menuTheme: string | null;
  currency: string | null;
  taxRate: number | null;
  serviceCharge: number | null;
  openingHours: string | null;
  categories: MenuCategory[];
};

/**
 * Loads the public menu, translations included. Catalog translations are an
 * optional enhancement: if the translation relation is unavailable (client not
 * regenerated, tables not migrated yet), the menu still renders from the base
 * French columns instead of failing the whole page.
 */
async function getMenu(slug: string): Promise<MenuRestaurant | null> {
  const where = { slug, isActive: true } as const;

  try {
    return (await prisma.restaurant.findFirst({
      where,
      select: {
        ...RESTAURANT_FIELDS,
        categories: {
          where: { isVisible: true },
          orderBy: { sortOrder: "asc" },
          select: {
            id: true,
            name: true,
            description: true,
            translations: TRANSLATION_SELECT,
            products: {
              orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
              select: { ...PRODUCT_FIELDS, translations: TRANSLATION_SELECT },
            },
          },
        },
      },
    })) as MenuRestaurant | null;
  } catch (error) {
    if (!isMissingTranslationRelation(error)) throw error;

    console.warn(
      "[public-menu] catalog translations unavailable, falling back to base menu fields:",
      error instanceof Error ? error.message.split("\n")[0] : error,
    );

    return (await prisma.restaurant.findFirst({
      where,
      select: {
        ...RESTAURANT_FIELDS,
        categories: {
          where: { isVisible: true },
          orderBy: { sortOrder: "asc" },
          select: {
            id: true,
            name: true,
            description: true,
            products: {
              orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
              select: PRODUCT_FIELDS,
            },
          },
        },
      },
    })) as MenuRestaurant | null;
  }
}

/**
 * True when the failure is the optional translation relation being missing,
 * rather than a real database problem we should surface.
 */
function isMissingTranslationRelation(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (
    error instanceof Prisma.PrismaClientValidationError &&
    message.includes("translations")
  ) {
    return true;
  }
  // P2021: table does not exist — translations tables not migrated yet.
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021") {
    return true;
  }
  return /product_translations|category_translations/.test(message);
}

function localizeCategories(categories: MenuCategory[], locale: Locale) {
  return categories.map((category) => {
    const cat = pickLocalizedName(category, category.translations, locale);
    return {
      id: category.id,
      name: cat.name,
      description: cat.description,
      products: category.products.map((product) => {
        const p = pickLocalizedName(product, product.translations, locale);
        return {
          id: product.id,
          name: p.name,
          description: p.description,
          price: Number.isFinite(product.price) ? Number(product.price) : 0,
          imageUrl: product.imageUrl,
          isAvailable: product.isAvailable,
          isPopular: product.isPopular,
          isFeatured: product.isFeatured,
          isVegetarian: product.isVegetarian,
          isSpicy: product.isSpicy,
          isNew: product.isNew,
          extras: product.extras.map((extra) => ({
            id: extra.id,
            name: extra.name,
            price: Number.isFinite(extra.price) ? Number(extra.price) : 0,
          })),
        };
      }),
    };
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { restaurantSlug } = await params;
  const restaurant = await prisma.restaurant.findUnique({
    where: { slug: restaurantSlug },
    select: { name: true, description: true, coverUrl: true, logoUrl: true, city: true },
  });

  if (!restaurant) return { title: "Menu introuvable" };

  const title = `${restaurant.name} — Menu`;
  const description =
    restaurant.description ||
    `Découvrez le menu de ${restaurant.name}${restaurant.city ? ` à ${restaurant.city}` : ""} et commandez via WhatsApp.`;
  const image = restaurant.coverUrl || restaurant.logoUrl || undefined;

  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(`/menu/${restaurantSlug}`) },
    openGraph: {
      title: `${title} | MenuFlow`,
      description,
      type: "website",
      url: absoluteUrl(`/menu/${restaurantSlug}`),
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | MenuFlow`,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function PublicMenuPage({ params }: Props) {
  const { restaurantSlug } = await params;
  const restaurant = await getMenu(restaurantSlug);
  if (!restaurant) notFound();

  // Anonymous customers have no session: an unreadable or unknown cookie value
  // must resolve to the default locale, never throw.
  let locale: Locale = "fr";
  try {
    const jar = await cookies();
    locale = resolveLocale(jar.get(LOCALE_COOKIE)?.value);
  } catch {
    // cookies() unavailable — keep the default locale.
  }

  const status = getOpenStatus(restaurant.openingHours);
  const categories = localizeCategories(
    restaurant.categories.filter((category) => category.products.length > 0),
    locale,
  );

  return (
    <PublicMenuClient
      restaurant={{
        name: restaurant.name,
        slug: restaurant.slug,
        description: restaurant.description,
        address: restaurant.address,
        city: restaurant.city,
        phone: restaurant.phone,
        whatsapp: restaurant.whatsapp,
        logoUrl: restaurant.logoUrl,
        coverUrl: restaurant.coverUrl,
        primaryColor: restaurant.primaryColor || "#E53935",
        theme: restaurant.menuTheme === "dark" ? "dark" : "light",
        currency: restaurant.currency || "DH",
        taxRate: restaurant.taxRate ?? 0,
        serviceCharge: restaurant.serviceCharge ?? 0,
      }}
      openStatus={{ isOpen: status.isOpen, label: status.label, schedule: status.schedule }}
      categories={categories}
    />
  );
}
