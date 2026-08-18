import { createHmac, timingSafeEqual } from "crypto";
import { absoluteUrl } from "@/lib/utils";
import { BillingError } from "@/lib/billing-errors";
import type {
  CheckoutRequest,
  CheckoutResult,
  NormalizedWebhookEvent,
  PaymentProvider,
} from "@/services/billing/types";

/**
 * Development-only simulator. Never selected in production.
 * Completing a payment requires an explicit simulate call, which then flows
 * through the same webhook processor as a real provider.
 */
export class DevPaymentProvider implements PaymentProvider {
  name = "dev" as const;

  isConfigured() {
    return process.env.NODE_ENV !== "production";
  }

  async createCheckoutSession(input: CheckoutRequest): Promise<CheckoutResult> {
    if (process.env.NODE_ENV === "production") {
      throw new BillingError("Le simulateur de paiement n'est pas disponible en production.", "DEV_ONLY", 403);
    }
    const sessionId = `dev_${crypto.randomUUID()}`;
    const url = absoluteUrl(
      `/checkout/${input.metadata.checkoutId ?? sessionId}?simulate=1&session=${encodeURIComponent(sessionId)}`,
    );
    return { url, sessionId, provider: "dev" };
  }

  async getSubscription(providerSubscriptionId: string) {
    return {
      id: providerSubscriptionId,
      status: "active",
      cancelAtPeriodEnd: false,
      currentPeriodEnd: null,
    };
  }

  async cancelSubscription() {
    // No remote subscription to cancel.
  }

  async resumeSubscription() {
    // No remote subscription to resume.
  }

  async changeSubscription() {
    // Plan changes are applied locally after a verified webhook.
  }

  verifyWebhook(payload: string, headers: Headers) {
    if (process.env.NODE_ENV === "production") return false;
    const secret = process.env.PAYMENT_WEBHOOK_SECRET || "menuflow-dev-webhook";
    const signature = headers.get("x-menuflow-dev-signature");
    if (!signature) return false;
    const expected = createHmac("sha256", secret).update(payload).digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  parseWebhook(payload: string): NormalizedWebhookEvent {
    const data = JSON.parse(payload) as {
      id?: string;
      type?: NormalizedWebhookEvent["type"];
      restaurantId?: string;
      planKey?: string;
      checkoutSessionId?: string;
      providerSubscriptionId?: string;
      providerPaymentId?: string;
      amountMinor?: number;
      currency?: string;
      currentPeriodEnd?: string;
      cancelAtPeriodEnd?: boolean;
    };
    if (!data.id || !data.type) {
      throw new BillingError("Événement de simulateur invalide.", "INVALID_WEBHOOK", 400);
    }
    return {
      provider: "dev",
      providerEventId: data.id,
      type: data.type,
      restaurantId: data.restaurantId ?? null,
      planKey: data.planKey ?? null,
      checkoutSessionId: data.checkoutSessionId ?? null,
      providerSubscriptionId: data.providerSubscriptionId ?? `dev_sub_${data.restaurantId ?? "unknown"}`,
      providerPaymentId: data.providerPaymentId ?? data.id,
      amountMinor: data.amountMinor ?? null,
      currency: data.currency ?? "MAD",
      currentPeriodEnd: data.currentPeriodEnd ? new Date(data.currentPeriodEnd) : null,
      cancelAtPeriodEnd: data.cancelAtPeriodEnd,
      raw: data,
    };
  }
}

export function signDevWebhook(payload: string) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET || "menuflow-dev-webhook";
  return createHmac("sha256", secret).update(payload).digest("hex");
}
