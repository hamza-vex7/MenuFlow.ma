import { DevPaymentProvider } from "@/services/billing/providers/dev";
import { NonePaymentProvider } from "@/services/billing/providers/none";
import { PayzonePaymentProvider } from "@/services/billing/providers/payzone";
import { StripePaymentProvider } from "@/services/billing/providers/stripe";
import type { PaymentProvider, PaymentProviderName } from "@/services/billing/types";

const noneProvider = new NonePaymentProvider();
const devProvider = new DevPaymentProvider();
const payzoneProvider = new PayzonePaymentProvider();
const stripeProvider = new StripePaymentProvider();

export function resolvePaymentProviderName(): PaymentProviderName {
  const explicit = (process.env.PAYMENT_PROVIDER || "").trim().toLowerCase();
  if (explicit === "payzone") return "payzone";
  if (explicit === "stripe") return "stripe";
  if (explicit === "dev") return "dev";
  if (explicit === "none") return "none";
  if (process.env.STRIPE_SECRET_KEY) return "stripe";
  if (process.env.NODE_ENV !== "production") return "dev";
  return "none";
}

export function getPaymentProvider(): PaymentProvider {
  const name = resolvePaymentProviderName();
  if (name === "payzone") return payzoneProvider;
  if (name === "stripe") return stripeProvider;
  if (name === "dev") {
    if (process.env.NODE_ENV === "production") return noneProvider;
    return devProvider;
  }
  return noneProvider;
}

export function getPaymentProviderByName(name: string): PaymentProvider {
  if (name === "payzone") return payzoneProvider;
  if (name === "stripe") return stripeProvider;
  if (name === "dev") {
    if (process.env.NODE_ENV === "production") return noneProvider;
    return devProvider;
  }
  return noneProvider;
}

export function isDevBillingEnabled() {
  return process.env.NODE_ENV !== "production" && resolvePaymentProviderName() === "dev";
}
