import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { generateQrDataUrl, generateQrSvg } from "@/lib/qr";
import { absoluteUrl } from "@/lib/utils";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { z } from "zod";

const updateSchema = z.object({
  logoEnabled: z.boolean().optional(),
  brandColor: z.string().optional(),
  size: z.number().min(128).max(1024).optional(),
  margin: z.number().min(0).max(10).optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    let qr = await prisma.qrCode.findFirst({
      where: { restaurantId: restaurant.id },
      orderBy: { createdAt: "desc" },
    });

    const menuUrl = absoluteUrl(`/menu/${restaurant.slug}`);
    if (!qr) {
      qr = await prisma.qrCode.create({
        data: {
          restaurantId: restaurant.id,
          menuUrl,
          brandColor: restaurant.primaryColor,
        },
      });
    } else if (qr.menuUrl !== menuUrl) {
      qr = await prisma.qrCode.update({
        where: { id: qr.id },
        data: { menuUrl },
      });
    }

    // The encoded URL is tagged so arrivals from a physical QR are measurable,
    // while the copyable link stays clean.
    const encodedUrl = `${menuUrl}?src=qr`;
    const dataUrl = await generateQrDataUrl({
      url: encodedUrl,
      size: qr.size,
      margin: qr.margin,
      color: qr.brandColor || "#0F172A",
      logoEnabled: qr.logoEnabled,
    });
    const svg = await generateQrSvg({
      url: encodedUrl,
      size: qr.size,
      margin: qr.margin,
      color: qr.brandColor || "#0F172A",
      logoEnabled: qr.logoEnabled,
    });

    return jsonOk({
      qr,
      menuUrl,
      dataUrl,
      svg,
      restaurant: {
        name: restaurant.name,
        logoUrl: restaurant.logoUrl,
        primaryColor: restaurant.primaryColor,
      },
    });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const parsed = updateSchema.safeParse(await req.json());
    if (!parsed.success) return jsonError("Données invalides", 400);

    const existing = await prisma.qrCode.findFirst({
      where: { restaurantId: restaurant.id },
    });
    if (!existing) return jsonError("QR introuvable.", 404);

    const qr = await prisma.qrCode.update({
      where: { id: existing.id },
      data: parsed.data,
    });

    return jsonOk({ qr });
  } catch (e) {
    return handleApiError(e);
  }
}
