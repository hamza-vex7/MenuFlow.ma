import { BillingError } from "@/lib/billing-errors";
import type { CheckoutResult, NormalizedWebhookEvent, PaymentProvider } from "@/services/billing/types";

/**
 * Production fallback when no payment provider credentials exist.
 * Paid checkouts are refused; free-plan assignment still works in BillingService.
 */
export class NonePaymentProvider implements PaymentProvider {
  name = "none" as const;

  isConfigured() {
    return false;
  }

  async createCheckoutSession(): Promise<CheckoutResult> {
    throw new BillingError(
      "Aucun prestataire de paiement n'est configuré. Les abonnements payants seront disponibles après l'intégration Payzone.",
      "PROVIDER_NOT_CONFIGURED",
      503,
    );
  }

  async getSubscription() {
    return null;
  }

  async cancelSubscription() {
    // Local cancellation is handled by BillingService when there is no remote sub.
  }

  async resumeSubscription() {
    // Local resume is handled by BillingService.
  }

  async changeSubscription() {
    throw new BillingError(
      "Le changement de plan payant nécessite un prestataire de paiement configuré.",
      "PROVIDER_NOT_CONFIGURED",
      503,
    );
  }

  verifyWebhook() {
    return false;
  }

  parseWebhook(): NormalizedWebhookEvent {
    throw new BillingError("Aucun prestataire de paiement n'est configuré.", "PROVIDER_NOT_CONFIGURED", 400);
  }
}
