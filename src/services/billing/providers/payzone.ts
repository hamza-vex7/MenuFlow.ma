import { BillingError } from "@/lib/billing-errors";
import type {
  CheckoutResult,
  NormalizedWebhookEvent,
  PaymentProvider,
  ProviderSubscription,
} from "@/services/billing/types";

/**
 * Payzone boundary only. Method signatures are stable; request/response formats
 * are intentionally unimplemented until official Payzone documentation and
 * credentials are provided. Do not invent endpoints or payload shapes here.
 */
export class PayzonePaymentProvider implements PaymentProvider {
  name = "payzone" as const;

  isConfigured() {
    return Boolean(
      process.env.PAYMENT_API_KEY &&
        process.env.PAYMENT_MERCHANT_ID &&
        process.env.PAYMENT_WEBHOOK_SECRET,
    );
  }

  async createCheckoutSession(): Promise<CheckoutResult> {
    throw new BillingError(
      "Payzone n'est pas encore intégré. Ajoutez les identifiants officiels et l'implémentation du provider une fois la documentation disponible.",
      "PAYZONE_NOT_IMPLEMENTED",
      501,
    );
  }

  async getSubscription(): Promise<ProviderSubscription | null> {
    throw new BillingError("Payzone n'est pas encore intégré.", "PAYZONE_NOT_IMPLEMENTED", 501);
  }

  async cancelSubscription() {
    throw new BillingError("Payzone n'est pas encore intégré.", "PAYZONE_NOT_IMPLEMENTED", 501);
  }

  async resumeSubscription() {
    throw new BillingError("Payzone n'est pas encore intégré.", "PAYZONE_NOT_IMPLEMENTED", 501);
  }

  async changeSubscription() {
    throw new BillingError(
      "La proration Payzone n'est pas implémentée. Elle sera ajoutée d'après la documentation officielle.",
      "PAYZONE_NOT_IMPLEMENTED",
      501,
    );
  }

  verifyWebhook() {
    return false;
  }

  parseWebhook(): NormalizedWebhookEvent {
    throw new BillingError("Payzone n'est pas encore intégré.", "PAYZONE_NOT_IMPLEMENTED", 501);
  }
}
