import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { PublicMenuClient } from "@/components/menu/public-menu-client";
import { getOpenStatus } from "@/lib/hours";
import { absoluteUrl } from "@/lib/utils";

type Props = { params: Promise<{ restaurantSlug: string }> };

export const revalidate = 0;

async function getMenu(slug: string) {
  return prisma.restaurant.findFirst({
    where: { slug, isActive: true },
    select: {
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
      categories: {
        where: { isVisible: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          products: {
            orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
            select: {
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
            },
          },
        },
      },
    },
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

  const status = getOpenStatus(restaurant.openingHours);
  const categories = restaurant.categories.filter((category) => category.products.length > 0);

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
        primaryColor: restaurant.primaryColor,
        theme: restaurant.menuTheme === "dark" ? "dark" : "light",
        currency: restaurant.currency,
        taxRate: restaurant.taxRate,
        serviceCharge: restaurant.serviceCharge,
      }}
      openStatus={{ isOpen: status.isOpen, label: status.label, schedule: status.schedule }}
      categories={categories}
    />
  );
}
