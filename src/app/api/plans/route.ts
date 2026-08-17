import { handleApiError, jsonOk } from "@/lib/api";
import { getSubscriptionPlans } from "@/services/pricing";

/** Public catalog of active subscription plans (no auth). */
export async function GET() {
  try {
    const plans = await getSubscriptionPlans({ activeOnly: true });
    return jsonOk({ plans });
  } catch (e) {
    return handleApiError(e);
  }
}
