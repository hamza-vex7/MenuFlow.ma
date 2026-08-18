import { NextRequest } from "next/server";
import { z } from "zod";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { isDevBillingEnabled } from "@/services/billing/provider";
import { simulateDevEvent } from "@/services/billing/service";
import { signDevWebhook } from "@/services/billing/providers/dev";
import { addBillingPeriod } from "@/services/billing/period";
import { prisma } from "@/lib/db/prisma";

const schema = z.object({
  type: z.enum([
    "payment.succeeded",
    "payment.failed",
    "subscription.renewed",
    "subscription.cancelled",
    "subscription.expired",
    "checkout.completed",
    "checkout.cancelled",
  ]),
  checkoutId: z.string().optional(),
  restaurantId: z.string().optional(),
});

/**
 * Development-only simulator. Production always 404s. Events are signed and
 * processed through the same webhook pipeline as a real provider.
 */
export async function POST(req: NextRequest) {
  if (!isDevBillingEnabled()) {
    return jsonError("Introuvable.", 404);
  }
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return jsonError("Simulation invalide.", 400);

    const checkout = parsed.data.checkoutId
      ? await prisma.billingCheckoutSession.findUnique({ where: { id: parsed.data.checkoutId } })
      : null;
    if (checkout && checkout.restaurantId !== restaurant.id && user.role !== "ADMIN") {
      return jsonError("Session de paiement introuvable.", 404);
    }
    const restaurantId =
      user.role === "ADMIN" && parsed.data.restaurantId
        ? parsed.data.restaurantId
        : checkout?.restaurantId || restaurant.id;

    const now = new Date();
    const payload = {
      id: `dev_evt_${crypto.randomUUID()}`,
      type: parsed.data.type,
      restaurantId,
      planKey: checkout?.planKey ?? "PRO",
      checkoutSessionId: checkout?.id,
      amountMinor: checkout?.amountMinor,
      currency: checkout?.currency ?? "MAD",
      currentPeriodEnd: addBillingPeriod(now, checkout?.billingInterval ?? "month").toISOString(),
      providerSubscriptionId: `dev_sub_${restaurantId}`,
      providerPaymentId: `dev_pay_${crypto.randomUUID()}`,
    };
    const body = JSON.stringify(payload);
    const headers = new Headers({ "x-menuflow-dev-signature": signDevWebhook(body) });

    const { DevPaymentProvider } = await import("@/services/billing/providers/dev");
    const provider = new DevPaymentProvider();
    if (!provider.verifyWebhook(body, headers)) {
      return jsonError("Signature de simulation invalide.", 400);
    }
    const event = provider.parseWebhook(body);
    const result = await simulateDevEvent(event);
    return jsonOk({ simulated: true, duplicate: result.duplicate, event: event.type });
  } catch (e) {
    return handleApiError(e);
  }
}
