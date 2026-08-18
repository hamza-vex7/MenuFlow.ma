import { prisma } from "@/lib/db/prisma";
import { absoluteUrl, slugify } from "@/lib/utils";
import { DEFAULT_OPENING_HOURS } from "@/lib/constants";
import { assignInitialSubscription } from "@/services/billing/service";

export async function createUniqueSlug(name: string) {
  const base = slugify(name) || "restaurant";
  let slug = base;
  let i = 1;
  while (await prisma.restaurant.findUnique({ where: { slug } })) {
    slug = `${base}-${i++}`;
  }
  return slug;
}

export async function createRestaurantForUser(params: {
  userId: string;
  name: string;
  ownerName?: string;
}) {
  const slug = await createUniqueSlug(params.name);
  const appUrl = absoluteUrl(`/menu/${slug}`);

  const restaurant = await prisma.$transaction(async (tx) => {
    return tx.restaurant.create({
      data: {
        name: params.name,
        slug,
        openingHours: JSON.stringify(DEFAULT_OPENING_HOURS),
        members: {
          create: {
            userId: params.userId,
            role: "OWNER",
          },
        },
        qrCodes: {
          create: {
            menuUrl: appUrl,
            brandColor: "#E53935",
          },
        },
      },
    });
  });

  await assignInitialSubscription(restaurant.id);
  return prisma.restaurant.findUniqueOrThrow({
    where: { id: restaurant.id },
    include: { subscription: true },
  });
}

export async function recordAnalyticsEvent(params: {
  restaurantId: string;
  type: string;
  productId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  return prisma.analyticsEvent.create({
    data: {
      restaurantId: params.restaurantId,
      type: params.type,
      productId: params.productId ?? null,
      metadata: params.metadata ? JSON.stringify(params.metadata) : null,
    },
  });
}

export async function nextOrderNumber(restaurantId: string) {
  const count = await prisma.order.count({ where: { restaurantId } });
  return `MF-${String(count + 1).padStart(4, "0")}`;
}
