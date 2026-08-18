/**
 * Legacy billing entrypoint. New code should import from `@/services/billing/*`.
 */
export { createCheckoutSession } from "@/services/billing/legacy";
export { isStripeConfigured, verifyStripeSignature } from "@/services/billing/legacy";
