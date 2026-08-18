import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import {
  adminAssignPlan,
  adminCancelSubscription,
  adminReactivateSubscription,
} from "@/services/billing/service";
import { formatPriceFromMinor } from "@/lib/money";

async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new Error("FORBIDDEN");
  return user;
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const status = req.nextUrl.searchParams.get("status");
    const subscriptions = await prisma.subscription.findMany({
      where: status ? { status: status as never } : undefined,
      include: {
        restaurant: { select: { id: true, name: true, slug: true } },
        planDef: { select: { name: true, slug: true, priceMinor: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return jsonOk({
      subscriptions: subscriptions.map((sub) => ({
        id: sub.id,
        restaurant: sub.restaurant,
        plan: sub.plan,
        planName: sub.planDef?.name ?? sub.plan,
        status: sub.status,
        priceLabel: formatPriceFromMinor(sub.priceMinor ?? sub.planDef?.priceMinor ?? 0, sub.currency, {
          interval: sub.billingInterval,
        }),
        provider: sub.provider,
        currentPeriodEnd: sub.currentPeriodEnd ?? sub.renewalDate,
        cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
        createdAt: sub.createdAt,
      })),
    });
  } catch (e) {
    return handleApiError(e);
  }
}

const actionSchema = z.object({
  restaurantId: z.string().min(1),
  action: z.enum(["assign", "extend", "trial", "cancel", "reactivate"]),
  planKey: z.string().optional(),
  reason: z.string().min(3),
  extendDays: z.number().int().positive().optional(),
  immediate: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const parsed = actionSchema.safeParse(await req.json());
    if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "Données invalides.", 400);

    const { action, restaurantId, reason, planKey, extendDays, immediate } = parsed.data;
    if (action === "assign" || action === "extend" || action === "trial") {
      if (!planKey) return jsonError("Plan requis.", 400);
      const subscription = await adminAssignPlan({
        restaurantId,
        planKey,
        reason,
        adminUserId: admin.id,
        extendDays: action === "extend" ? extendDays ?? 30 : undefined,
        grantTrial: action === "trial",
      });
      return jsonOk({ subscription });
    }
    if (action === "cancel") {
      const subscription = await adminCancelSubscription({
        restaurantId,
        reason,
        adminUserId: admin.id,
        immediate,
      });
      return jsonOk({ subscription });
    }
    const subscription = await adminReactivateSubscription({
      restaurantId,
      reason,
      adminUserId: admin.id,
    });
    return jsonOk({ subscription });
  } catch (e) {
    return handleApiError(e);
  }
}
