import { NextRequest } from "next/server";
import { getPaymentProvider, getPaymentProviderByName } from "@/services/billing/provider";
import { applyNormalizedWebhook } from "@/services/billing/lifecycle";
import { jsonError, jsonOk } from "@/lib/api";

/**
 * Canonical payment webhook. Provider-specific routes (e.g. Stripe) should
 * forward here or call the same processor. Activation never happens from the
 * browser success page — only from a verified event.
 */
export async function POST(req: NextRequest) {
  const payload = await req.text();
  const hinted = req.nextUrl.searchParams.get("provider") || req.headers.get("x-payment-provider");
  const provider = hinted ? getPaymentProviderByName(hinted) : getPaymentProvider();

  const valid = await provider.verifyWebhook(payload, req.headers);
  if (!valid) return jsonError("Signature de webhook invalide.", 400, "INVALID_WEBHOOK");

  let event;
  try {
    event = provider.parseWebhook(payload);
  } catch {
    return jsonError("Charge utile de webhook invalide.", 400, "INVALID_WEBHOOK");
  }

  try {
    const result = await applyNormalizedWebhook(event);
    return jsonOk({ received: true, duplicate: result.duplicate });
  } catch (error) {
    console.error("[billing-webhook]", error);
    return jsonError("Traitement du webhook impossible.", 500, "WEBHOOK_FAILED");
  }
}
