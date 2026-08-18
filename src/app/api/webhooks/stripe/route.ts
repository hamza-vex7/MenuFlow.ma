import { NextRequest } from "next/server";
import { getPaymentProviderByName } from "@/services/billing/provider";
import { applyNormalizedWebhook } from "@/services/billing/lifecycle";
import { jsonError, jsonOk } from "@/lib/api";

/** Legacy Stripe endpoint — verifies with the Stripe adapter then uses the shared processor. */
export async function POST(req: NextRequest) {
  const payload = await req.text();
  const stripe = getPaymentProviderByName("stripe");
  if (!stripe.verifyWebhook(payload, req.headers)) {
    return jsonError("Signature Stripe invalide.", 400);
  }
  try {
    const event = stripe.parseWebhook(payload);
    const result = await applyNormalizedWebhook(event);
    return jsonOk({ received: true, duplicate: result.duplicate });
  } catch (error) {
    console.error("[stripe-webhook]", error);
    return jsonError("Traitement Stripe impossible.", 500);
  }
}
