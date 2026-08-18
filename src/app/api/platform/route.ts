import { NextRequest } from "next/server";
import { handleApiError, jsonOk } from "@/lib/api";
import {
  getActiveAnnouncements,
  getBrandConfig,
  getDashboardWidgets,
  getFeatureFlags,
  getLanguageConfig,
  getMaintenanceConfig,
  getNavigationConfig,
  getPublicMenuConfig,
  getRegistrationConfig,
  getWhatsAppConfig,
  getQrPlatformConfig,
} from "@/services/platform-config";
import { getActiveTheme } from "@/services/theme";

/** Public/runtime platform config for the app (no secrets). */
export async function GET(req: NextRequest) {
  try {
    const scope = req.nextUrl.searchParams.get("scope") ?? "runtime";

    if (scope === "maintenance") {
      return jsonOk({ maintenance: await getMaintenanceConfig() });
    }

    const [brand, nav, flags, widgets, announcements, publicMenu, whatsapp, qr, registration, maintenance, theme, languages] =
      await Promise.all([
        getBrandConfig(),
        getNavigationConfig(),
        getFeatureFlags(),
        getDashboardWidgets(),
        getActiveAnnouncements(),
        getPublicMenuConfig(),
        getWhatsAppConfig(),
        getQrPlatformConfig(),
        getRegistrationConfig(),
        getMaintenanceConfig(),
        getActiveTheme(),
        getLanguageConfig(),
      ]);

    return jsonOk({
      themeCss: theme.css,
      themeName: theme.name,
      brand,
      nav: nav.filter((n) => n.visible),
      flags: flags.map((f) => ({
        key: f.key,
        enabled: f.enabled,
        beta: f.beta,
        comingSoon: f.comingSoon,
        requiredPlan: f.requiredPlan,
      })),
      widgets: widgets.filter((w) => w.visible),
      announcements,
      publicMenu,
      whatsapp,
      languages,
      qr,
      registration,
      maintenance,
    });
  } catch (e) {
    return handleApiError(e);
  }
}
