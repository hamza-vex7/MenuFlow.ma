import { getPaymentProvider } from "@/services/billing/provider";
import { StripePaymentProvider } from "@/services/billing/providers/stripe";
import { startCheckout } from "@/services/billing/service";
import type { PlanKey } from "@/lib/constants";

const stripe = new StripePaymentProvider();

export function isStripeConfigured() {
  return stripe.isConfigured();
}

export function verifyStripeSignature(payload: string, header: string | null) {
  const headers = new Headers();
  if (header) headers.set("stripe-signature", header);
  return stripe.verifyWebhook(payload, headers);
}

/** @deprecated Use startCheckout from billing/service. */
export async function createCheckoutSession(input: {
  plan: Exclude<PlanKey, "FREE">;
  restaurantId: string;
  email: string;
}) {
  const provider = getPaymentProvider();
  if (provider.name !== "stripe" && !stripe.isConfigured()) {
    throw new Error("Stripe n'est pas configuré.");
  }
  const result = await startCheckout({
    restaurantId: input.restaurantId,
    restaurantName: "MenuFlow",
    email: input.email,
    planKey: input.plan,
  });
  if ("checkoutId" in result && result.checkoutUrl) {
    return { id: result.checkoutId, url: result.checkoutUrl };
  }
  throw new Error("Checkout indisponible pour ce plan.");
}
