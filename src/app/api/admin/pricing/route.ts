import { NextRequest } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import {
  getPricingChangeHistory,
  getSubscriptionPlans,
  updateSubscriptionPlan,
} from "@/services/pricing";

async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new Error("FORBIDDEN");
  return user;
}

export async function GET() {
  try {
    await requireAdmin();
    const [plans, history] = await Promise.all([
      getSubscriptionPlans({ activeOnly: false, bypassCache: true }),
      getPricingChangeHistory(40),
    ]);
    return jsonOk({ plans, history });
  } catch (e) {
    return handleApiError(e);
  }
}

const updateSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  tagline: z.string().optional(),
  description: z.string().optional(),
  price: z.number().optional(),
  currency: z.string().optional(),
  billingInterval: z.string().optional(),
  features: z.array(z.string()).optional(),
  maxProducts: z.number().int().nullable().optional(),
  whatsappOrdering: z.boolean().optional(),
  analytics: z.boolean().optional(),
  customBranding: z.boolean().optional(),
  customerDb: z.boolean().optional(),
  staffAccounts: z.number().int().optional(),
  paymentProvider: z.string().nullable().optional(),
  paymentProviderPriceId: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  displayOrder: z.number().int().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const parsed = updateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Données invalides.", 400);
    }

    const { id, ...input } = parsed.data;
    const result = await updateSubscriptionPlan(id, input, admin.id);

    if (!result.ok) {
      return jsonError(result.errors.join(" ") || "Mise à jour impossible.", 400, "VALIDATION");
    }

    return jsonOk({
      plan: result.plan,
      stripePriceCleared: result.stripePriceCleared,
      notice: result.stripePriceCleared
        ? "Prix mis à jour. L'ID prix du prestataire a été effacé pour éviter une facturation obsolète — synchronisez Stripe si besoin."
        : "Plan mis à jour.",
    });
  } catch (e) {
    return handleApiError(e);
  }
}
