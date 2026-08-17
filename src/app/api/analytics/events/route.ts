import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { recordAnalyticsEvent } from "@/services/restaurants";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { z } from "zod";

const schema = z.object({
  restaurantSlug: z.string(),
  type: z.enum(["menu_view", "product_view", "qr_scan", "cart_created", "order_created"]),
  productId: z.string().optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return jsonError("Données invalides", 400);

    const restaurant = await prisma.restaurant.findUnique({
      where: { slug: parsed.data.restaurantSlug },
    });
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    if (parsed.data.type === "product_view" && parsed.data.productId) {
      await prisma.product.updateMany({
        where: { id: parsed.data.productId, restaurantId: restaurant.id },
        data: { views: { increment: 1 } },
      });
    }

    await recordAnalyticsEvent({
      restaurantId: restaurant.id,
      type: parsed.data.type,
      productId: parsed.data.productId,
      metadata: parsed.data.metadata,
    });

    return jsonOk({ ok: true });
  } catch (e) {
    return handleApiError(e);
  }
}
