import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/auth/admin";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import {
  createAnnouncement,
  getPlatformConfigBundle,
  listConfigurationVersions,
  listAuditLogs,
  reorderNavigation,
  restoreConfigurationVersion,
  snapshotConfiguration,
  updateAnnouncement,
  updateDashboardWidget,
  updateFeatureFlag,
  updateNavigationItem,
  updatePlatformSettings,
} from "@/services/platform-config";
import { getSubscriptionPlans, updateSubscriptionPlan } from "@/services/pricing";

export async function GET(req: NextRequest) {
  try {
    await requireSuperAdmin();
    const view = req.nextUrl.searchParams.get("view");

    if (view === "audit") {
      const logs = await listAuditLogs({
        q: req.nextUrl.searchParams.get("q") ?? undefined,
        action: req.nextUrl.searchParams.get("action") ?? undefined,
        resourceType: req.nextUrl.searchParams.get("resourceType") ?? undefined,
        from: req.nextUrl.searchParams.get("from") ?? undefined,
        to: req.nextUrl.searchParams.get("to") ?? undefined,
      });
      return jsonOk({ logs });
    }

    if (view === "versions") {
      return jsonOk({ versions: await listConfigurationVersions() });
    }

    const bundle = await getPlatformConfigBundle();
    const plans = await getSubscriptionPlans({ activeOnly: false, bypassCache: true });
    return jsonOk({ ...bundle, plans });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireSuperAdmin();
    const body = await req.json();
    const action = body?.action as string | undefined;
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;

    if (action === "update_settings") {
      const updates = z
        .array(z.object({ key: z.string(), value: z.unknown(), saveAsDraft: z.boolean().optional() }))
        .parse(body.updates);
      const result = await updatePlatformSettings(updates, admin.id);
      if (!result.ok) return jsonError(result.errors.join(" "), 400);
      return jsonOk({ notice: "Configuration enregistrée." });
    }

    if (action === "update_flag") {
      const key = z.string().parse(body.key);
      const data = z
        .object({
          enabled: z.boolean().optional(),
          beta: z.boolean().optional(),
          comingSoon: z.boolean().optional(),
          requiredPlan: z.string().nullable().optional(),
        })
        .parse(body.data ?? {});
      const result = await updateFeatureFlag(key, data, admin.id);
      if (!result.ok) return jsonError(result.errors[0] ?? "Erreur", 400);
      return jsonOk({ flag: result.flag });
    }

    if (action === "update_nav") {
      const id = z.string().parse(body.id);
      const data = z
        .object({
          visible: z.boolean().optional(),
          position: z.number().int().optional(),
          icon: z.string().optional(),
          requiredPlan: z.string().nullable().optional(),
          requiredFlag: z.string().nullable().optional(),
          labelKey: z.string().optional(),
        })
        .parse(body.data ?? {});
      const result = await updateNavigationItem(id, data, admin.id);
      if (!result.ok) return jsonError(result.errors[0] ?? "Erreur", 400);
      return jsonOk({ item: result.item });
    }

    if (action === "reorder_nav") {
      const ids = z.array(z.string()).parse(body.ids);
      await reorderNavigation(ids, admin.id);
      return jsonOk({ notice: "Navigation réordonnée." });
    }

    if (action === "update_widget") {
      const key = z.string().parse(body.key);
      const data = z
        .object({ visible: z.boolean().optional(), position: z.number().int().optional() })
        .parse(body.data ?? {});
      const result = await updateDashboardWidget(key, data, admin.id);
      if (!result.ok) return jsonError(result.errors[0] ?? "Erreur", 400);
      return jsonOk({ widget: result.widget });
    }

    if (action === "create_announcement") {
      const data = z
        .object({
          title: z.string().min(1),
          message: z.string().min(1),
          type: z.string().optional(),
          startsAt: z.string().optional(),
          endsAt: z.string().nullable().optional(),
          visible: z.boolean().optional(),
        })
        .parse(body.data);
      const row = await createAnnouncement(data, admin.id);
      return jsonOk({ announcement: row });
    }

    if (action === "update_announcement") {
      const id = z.string().parse(body.id);
      const data = z
        .object({
          title: z.string().optional(),
          message: z.string().optional(),
          type: z.string().optional(),
          startsAt: z.string().optional(),
          endsAt: z.string().nullable().optional(),
          visible: z.boolean().optional(),
        })
        .parse(body.data ?? {});
      const result = await updateAnnouncement(id, data, admin.id);
      if (!result.ok) return jsonError(result.errors[0] ?? "Erreur", 400);
      return jsonOk({ announcement: result.announcement });
    }

    if (action === "snapshot") {
      const label = z.string().min(1).parse(body.label ?? `Snapshot ${new Date().toISOString()}`);
      const version = await snapshotConfiguration(label, admin.id, body.note);
      return jsonOk({ version });
    }

    if (action === "restore") {
      const versionId = z.string().parse(body.versionId);
      const result = await restoreConfigurationVersion(versionId, admin.id);
      if (!result.ok) return jsonError(result.errors[0] ?? "Restauration impossible.", 400);
      return jsonOk({ notice: "Configuration restaurée." });
    }

    if (action === "update_plan_limits") {
      const id = z.string().parse(body.id);
      const data = z
        .object({
          maxProducts: z.number().int().nullable().optional(),
          maxCategories: z.number().int().nullable().optional(),
          staffAccounts: z.number().int().optional(),
          whatsappOrdering: z.boolean().optional(),
          analytics: z.boolean().optional(),
          customBranding: z.boolean().optional(),
          customerDb: z.boolean().optional(),
        })
        .parse(body.data ?? {});
      const result = await updateSubscriptionPlan(id, data, admin.id);
      if (!result.ok) return jsonError(result.errors.join(" "), 400);
      return jsonOk({ plan: result.plan, notice: "Limites du plan mises à jour." });
    }

    void ip;
    return jsonError("Action inconnue.", 400);
  } catch (e) {
    return handleApiError(e);
  }
}
