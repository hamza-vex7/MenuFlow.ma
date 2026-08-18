export type PaymentProviderName = "none" | "dev" | "payzone" | "stripe";

export type NormalizedWebhookType =
  | "payment.succeeded"
  | "payment.failed"
  | "subscription.created"
  | "subscription.renewed"
  | "subscription.cancelled"
  | "subscription.expired"
  | "subscription.updated"
  | "checkout.completed"
  | "checkout.cancelled";

export type CheckoutRequest = {
  restaurantId: string;
  restaurantName: string;
  email: string;
  planKey: string;
  planName: string;
  amountMinor: number;
  currency: string;
  billingInterval: string;
  successUrl: string;
  cancelUrl: string;
  metadata: Record<string, string>;
};

export type CheckoutResult = {
  url: string;
  sessionId: string;
  provider: PaymentProviderName;
};

export type ProviderSubscription = {
  id: string;
  status: string;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: Date | null;
};

export type NormalizedWebhookEvent = {
  provider: PaymentProviderName;
  providerEventId: string;
  type: NormalizedWebhookType;
  restaurantId?: string | null;
  planKey?: string | null;
  checkoutSessionId?: string | null;
  providerCustomerId?: string | null;
  providerSubscriptionId?: string | null;
  providerPaymentId?: string | null;
  amountMinor?: number | null;
  currency?: string | null;
  currentPeriodStart?: Date | null;
  currentPeriodEnd?: Date | null;
  cancelAtPeriodEnd?: boolean;
  raw: unknown;
};

export interface PaymentProvider {
  name: PaymentProviderName;
  isConfigured(): boolean;
  createCheckoutSession(input: CheckoutRequest): Promise<CheckoutResult>;
  getSubscription(providerSubscriptionId: string): Promise<ProviderSubscription | null>;
  cancelSubscription(providerSubscriptionId: string): Promise<void>;
  resumeSubscription(providerSubscriptionId: string): Promise<void>;
  changeSubscription(input: {
    providerSubscriptionId: string;
    planKey: string;
    amountMinor: number;
    currency: string;
    billingInterval: string;
  }): Promise<void>;
  verifyWebhook(payload: string, headers: Headers): boolean | Promise<boolean>;
  parseWebhook(payload: string): NormalizedWebhookEvent;
}
