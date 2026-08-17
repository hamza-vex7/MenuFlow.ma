import { createHmac, timingSafeEqual } from "crypto";
import type { PlanKey } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";
import { getSubscriptionPlanByKey } from "@/services/pricing";

const STRIPE_API = "https://api.stripe.com/v1";

export function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

function envPriceIdFor(plan: PlanKey) {
  if (plan === "PRO") return process.env.STRIPE_PRICE_PRO;
  if (plan === "BUSINESS") return process.env.STRIPE_PRICE_BUSINESS;
  return undefined;
}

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
  if (!res.ok) throw new Error(data.error?.message || "Stripe a refusé la requête.");
  return data;
}

/**
 * Creates a Stripe Checkout session from the **database catalog price**.
 * Never trusts a browser-sent amount. Prefers `paymentProviderPriceId` on the plan,
 * then env price IDs, then inline `price_data` from the current catalog price.
 */
export async function createCheckoutSession({
  plan,
  restaurantId,
  email,
}: {
  plan: Exclude<PlanKey, "FREE">;
  restaurantId: string;
  email: string;
}) {
  const catalog = await getSubscriptionPlanByKey(plan);
  if (!catalog || !catalog.isActive) {
    throw new Error("Ce plan n'est plus disponible.");
  }
  if (catalog.priceMinor <= 0) {
    throw new Error("Ce plan ne nécessite pas de paiement.");
  }

  const providerPriceId =
    catalog.paymentProviderPriceId || envPriceIdFor(plan) || undefined;

  const params: Record<string, string> = {
    mode: "subscription",
    "line_items[0][quantity]": "1",
    customer_email: email,
    client_reference_id: restaurantId,
    "metadata[restaurantId]": restaurantId,
    "metadata[plan]": plan,
    "metadata[priceMinor]": String(catalog.priceMinor),
    "metadata[currency]": catalog.currency,
    "subscription_data[metadata][restaurantId]": restaurantId,
    "subscription_data[metadata][plan]": plan,
    "subscription_data[metadata][priceMinor]": String(catalog.priceMinor),
    success_url: absoluteUrl("/subscription?checkout=success"),
    cancel_url: absoluteUrl("/subscription?checkout=cancelled"),
  };

  if (providerPriceId) {
    params["line_items[0][price]"] = providerPriceId;
  } else {
    params["line_items[0][price_data][currency]"] = catalog.currency.toLowerCase();
    params["line_items[0][price_data][unit_amount]"] = String(catalog.priceMinor);
    params["line_items[0][price_data][recurring][interval]"] =
      catalog.billingInterval === "year" ? "year" : "month";
    params["line_items[0][price_data][product_data][name]"] = `MenuFlow ${catalog.name}`;
  }

  const session = await stripeRequest("/checkout/sessions", params);
  return session as { id: string; url: string };
}

export function verifyStripeSignature(payload: string, header: string | null) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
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
