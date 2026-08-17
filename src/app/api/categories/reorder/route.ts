import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { z } from "zod";

const reorderSchema = z.object({
  orderedIds: z.array(z.string()).min(1),
});

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const parsed = reorderSchema.safeParse(await req.json());
    if (!parsed.success) return jsonError("Données invalides", 400);

    await prisma.$transaction(
      parsed.data.orderedIds.map((id, index) =>
        prisma.category.updateMany({
          where: { id, restaurantId: restaurant.id },
          data: { sortOrder: index },
        }),
      ),
    );

    return jsonOk({ ok: true });
  } catch (e) {
    return handleApiError(e);
  }
}
