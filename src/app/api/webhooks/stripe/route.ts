import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { verifyStripeSignature } from "@/services/billing";
import { jsonError, jsonOk } from "@/lib/api";
import { getPlanBillingSnapshot } from "@/services/pricing";
import type { PlanKey } from "@/lib/constants";

const CYCLE_MS = 30 * 24 * 60 * 60 * 1000;

type StripeEvent = {
  type: string;
  data: {
    object: {
      id?: string;
      customer?: string;
      subscription?: string;
      current_period_end?: number;
      metadata?: {
        restaurantId?: string;
        plan?: string;
        priceMinor?: string;
        currency?: string;
      };
    };
  };
};

export async function POST(req: NextRequest) {
  const payload = await req.text();

  if (!verifyStripeSignature(payload, req.headers.get("stripe-signature"))) {
    return jsonError("Signature Stripe invalide.", 400);
  }

  let event: StripeEvent;
  try {
    event = JSON.parse(payload) as StripeEvent;
  } catch {
    return jsonError("Charge utile invalide.", 400);
  }

  const object = event.data?.object ?? {};
  const restaurantId = object.metadata?.restaurantId;
  if (!restaurantId) return jsonOk({ ignored: true });

  const renewalDate = object.current_period_end
    ? new Date(object.current_period_end * 1000)
    : new Date(Date.now() + CYCLE_MS);

  switch (event.type) {
    case "checkout.session.completed":
    case "customer.subscription.updated":
    case "invoice.paid": {
      const plan = (object.metadata?.plan as PlanKey) ?? "PRO";
      const catalog = await getPlanBillingSnapshot(plan);
      const priceMinor =
        object.metadata?.priceMinor != null && !Number.isNaN(Number(object.metadata.priceMinor))
          ? Number(object.metadata.priceMinor)
          : catalog.priceMinor;
      const currency = object.metadata?.currency ?? catalog.currency;

      await prisma.subscription.upsert({
        where: { restaurantId },
        create: {
          restaurantId,
          plan,
          status: "ACTIVE",
          startDate: new Date(),
          renewalDate,
          priceMinor,
          currency,
          billingInterval: catalog.billingInterval,
          stripeCustomerId: object.customer ?? null,
          stripeSubId: object.subscription ?? object.id ?? null,
        },
        update: {
          plan,
          status: "ACTIVE",
          renewalDate,
          // Lock billing terms on activation/upgrade; do not rewrite on every invoice.paid
          // unless this is a plan change (handled by checkout metadata).
          ...(event.type === "checkout.session.completed"
            ? {
                priceMinor,
                currency,
                billingInterval: catalog.billingInterval,
              }
            : {}),
          stripeCustomerId: object.customer ?? undefined,
          stripeSubId: object.subscription ?? object.id ?? undefined,
        },
      });
      break;
    }
    case "customer.subscription.deleted":
    case "invoice.payment_failed": {
      await prisma.subscription.updateMany({
        where: { restaurantId },
        data: { status: event.type === "invoice.payment_failed" ? "PAST_DUE" : "CANCELLED" },
      });
      break;
    }
    default:
      break;
  }

  return jsonOk({ received: true });
}
