import { createHmac, timingSafeEqual } from "crypto";
import { BillingError } from "@/lib/billing-errors";
import { absoluteUrl } from "@/lib/utils";
import type {
  CheckoutRequest,
  CheckoutResult,
  NormalizedWebhookEvent,
  PaymentProvider,
} from "@/services/billing/types";

const STRIPE_API = "https://api.stripe.com/v1";

async function stripeRequest(path: string, params: Record<string, string>) {
  const res = await fetch(`${STRIPE_API}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(params),
  });
  const data = (await res.json()) as { error?: { message?: string } } & Record<string, unknown>;
  if (!res.ok) throw new BillingError(data.error?.message || "Stripe a refusé la requête.", "STRIPE", 502);
  return data;
}

/**
 * Optional legacy Stripe adapter. Kept so existing STRIPE_* env vars still work.
 * New production billing is expected to use Payzone once credentials exist.
 */
export class StripePaymentProvider implements PaymentProvider {
  name = "stripe" as const;

  isConfigured() {
    return Boolean(process.env.STRIPE_SECRET_KEY);
  }

  async createCheckoutSession(input: CheckoutRequest): Promise<CheckoutResult> {
    const params: Record<string, string> = {
      mode: "subscription",
      "line_items[0][quantity]": "1",
      customer_email: input.email,
      client_reference_id: input.restaurantId,
      "metadata[restaurantId]": input.restaurantId,
      "metadata[plan]": input.planKey,
      "metadata[priceMinor]": String(input.amountMinor),
      "metadata[currency]": input.currency,
      "metadata[checkoutId]": input.metadata.checkoutId ?? "",
      "subscription_data[metadata][restaurantId]": input.restaurantId,
      "subscription_data[metadata][plan]": input.planKey,
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
      "line_items[0][price_data][currency]": input.currency.toLowerCase(),
      "line_items[0][price_data][unit_amount]": String(input.amountMinor),
      "line_items[0][price_data][recurring][interval]": input.billingInterval === "year" ? "year" : "month",
      "line_items[0][price_data][product_data][name]": `MenuFlow ${input.planName}`,
    };
    const session = (await stripeRequest("/checkout/sessions", params)) as { id: string; url: string };
    return { url: session.url, sessionId: session.id, provider: "stripe" };
  }

  async getSubscription(providerSubscriptionId: string) {
    const data = (await stripeRequest(`/subscriptions/${providerSubscriptionId}`, {})) as {
      id: string;
      status: string;
      cancel_at_period_end?: boolean;
      current_period_end?: number;
    };
    return {
      id: data.id,
      status: data.status,
      cancelAtPeriodEnd: Boolean(data.cancel_at_period_end),
      currentPeriodEnd: data.current_period_end ? new Date(data.current_period_end * 1000) : null,
    };
  }

  async cancelSubscription(providerSubscriptionId: string) {
    await stripeRequest(`/subscriptions/${providerSubscriptionId}`, {
      cancel_at_period_end: "true",
    });
  }

  async resumeSubscription(providerSubscriptionId: string) {
    await stripeRequest(`/subscriptions/${providerSubscriptionId}`, {
      cancel_at_period_end: "false",
    });
  }

  async changeSubscription() {
    throw new BillingError(
      "Le changement de tarif Stripe (proration) n'est pas branché ici. Utilisez un nouveau checkout.",
      "NOT_IMPLEMENTED",
      501,
    );
  }

  verifyWebhook(payload: string, headers: Headers) {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    const header = headers.get("stripe-signature");
    if (!secret || !header) return false;
    const parts = header.split(",").reduce<Record<string, string>>((acc, part) => {
      const [key, value] = part.split("=");
      if (key && value) acc[key] = value;
      return acc;
    }, {});
    const timestamp = parts.t;
    const signature = parts.v1;
    if (!timestamp || !signature) return false;
    const expected = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  parseWebhook(payload: string): NormalizedWebhookEvent {
    const event = JSON.parse(payload) as {
      id: string;
      type: string;
      data?: {
        object?: {
          id?: string;
          customer?: string;
          subscription?: string;
          client_reference_id?: string;
          current_period_end?: number;
          cancel_at_period_end?: boolean;
          amount_total?: number;
          currency?: string;
          metadata?: Record<string, string>;
        };
      };
    };
    const object = event.data?.object ?? {};
    const meta = object.metadata ?? {};
    const map: Record<string, NormalizedWebhookEvent["type"]> = {
      "checkout.session.completed": "checkout.completed",
      "invoice.paid": "subscription.renewed",
      "invoice.payment_failed": "payment.failed",
      "customer.subscription.deleted": "subscription.cancelled",
      "customer.subscription.updated": "subscription.updated",
    };
    return {
      provider: "stripe",
      providerEventId: event.id,
      type: map[event.type] ?? "subscription.updated",
      restaurantId: meta.restaurantId || object.client_reference_id || null,
      planKey: meta.plan || null,
      checkoutSessionId: meta.checkoutId || (event.type.startsWith("checkout") ? object.id : null),
      providerCustomerId: object.customer ?? null,
      providerSubscriptionId: object.subscription ?? (event.type.includes("subscription") ? object.id : null),
      providerPaymentId: object.id ?? null,
      amountMinor: object.amount_total ?? (meta.priceMinor ? Number(meta.priceMinor) : null),
      currency: object.currency?.toUpperCase() ?? meta.currency ?? "MAD",
      currentPeriodEnd: object.current_period_end ? new Date(object.current_period_end * 1000) : null,
      cancelAtPeriodEnd: object.cancel_at_period_end,
      raw: event,
    };
  }
}

export function stripeSuccessUrl() {
  return absoluteUrl("/checkout/success");
}

export function stripeCancelUrl() {
  return absoluteUrl("/checkout/cancel");
}
