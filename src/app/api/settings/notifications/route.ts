import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";

const schema = z.object({
  notifyNewOrders: z.boolean().optional(),
  notifyDailySummary: z.boolean().optional(),
  notifyProductAlerts: z.boolean().optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const preferences = await prisma.user.findUnique({
      where: { id: user.id },
      select: { notifyNewOrders: true, notifyDailySummary: true, notifyProductAlerts: true },
    });
    return jsonOk({ preferences });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireUser();
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return jsonError("Préférences invalides.", 400);

    const preferences = await prisma.user.update({
      where: { id: user.id },
      data: parsed.data,
      select: { notifyNewOrders: true, notifyDailySummary: true, notifyProductAlerts: true },
    });

    return jsonOk({ preferences });
  } catch (e) {
    return handleApiError(e);
  }
}
