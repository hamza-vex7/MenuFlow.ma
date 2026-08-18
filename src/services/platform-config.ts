import { prisma } from "@/lib/db/prisma";
import {
  DASHBOARD_WIDGET_DEFAULTS,
  FEATURE_FLAG_DEFAULTS,
  PLATFORM_SETTING_DEFAULTS,
  REGISTERED_ROUTES,
  parseSettingValue,
  serializeSettingValue,
  type PlatformSettingDef,
} from "@/content/platform-defaults";
import type { PlanKey } from "@/lib/constants";
import { PLAN_ORDER } from "@/lib/constants";
import { extractVariables, missingRequiredVariables } from "@/lib/content-utils";

type CacheBucket = { at: number; data: unknown };
const cache = new Map<string, CacheBucket>();
const CACHE_TTL_MS = 8_000;

export function invalidatePlatformCache() {
  cache.clear();
}

function cached<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return Promise.resolve(hit.data as T);
  return loader().then((data) => {
    cache.set(key, { at: Date.now(), data });
    return data;
  });
}

export async function writeAuditLog(input: {
  adminUserId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  oldValue?: unknown;
  newValue?: unknown;
  ip?: string | null;
}) {
  await prisma.adminAuditLog.create({
    data: {
      adminUserId: input.adminUserId ?? null,
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId ?? null,
      oldValue: input.oldValue != null ? JSON.stringify(input.oldValue) : null,
      newValue: input.newValue != null ? JSON.stringify(input.newValue) : null,
      ip: input.ip ?? null,
    },
  });
}

let defaultsEnsured = false;

export async function ensurePlatformDefaults() {
  if (defaultsEnsured) return;
  const existing = await prisma.platformSetting.count();
  if (existing > 0) {
    const rows = await prisma.platformSetting.findMany({ select: { key: true } });
    const have = new Set(rows.map((row) => row.key));
    const missing = PLATFORM_SETTING_DEFAULTS.filter((def) => !have.has(def.key));
    if (missing.length) {
      await prisma.platformSetting.createMany({
        data: missing.map((def) => ({
          key: def.key,
          category: def.category,
          valueType: def.valueType,
          value: serializeSettingValue(def.valueType, def.defaultValue as never),
          description: def.description,
        })),
      }).catch(() => undefined);
    }
    const needsPlan = FEATURE_FLAG_DEFAULTS.filter((flag) => flag.requiredPlan).map((flag) => flag.key);
    const pendingFlags = await prisma.featureFlag.count({
      where: { key: { in: needsPlan }, requiredPlan: null },
    });
    if (pendingFlags > 0) {
      await Promise.all(
        FEATURE_FLAG_DEFAULTS.filter((flag) => flag.requiredPlan).map((flag) =>
          prisma.featureFlag.updateMany({
            where: { key: flag.key, requiredPlan: null },
            data: { requiredPlan: flag.requiredPlan },
          }),
        ),
      );
    }
    const [flagCount, navCount, widgetCount] = await Promise.all([
      prisma.featureFlag.count(),
      prisma.navigationItem.count(),
      prisma.dashboardWidget.count(),
    ]);
    if (flagCount > 0 && navCount > 0 && widgetCount > 0) {
      defaultsEnsured = true;
      return;
    }
  }

  for (const def of PLATFORM_SETTING_DEFAULTS) {
    await prisma.platformSetting.upsert({
      where: { key: def.key },
      create: {
        key: def.key,
        category: def.category,
        valueType: def.valueType,
        value: serializeSettingValue(def.valueType, def.defaultValue as never),
        description: def.description,
      },
      update: {},
    });
  }

  for (const flag of FEATURE_FLAG_DEFAULTS) {
    await prisma.featureFlag.upsert({
      where: { key: flag.key },
      create: {
        key: flag.key,
        name: flag.name,
        description: flag.description,
        enabled: flag.enabled,
        beta: flag.beta ?? false,
        comingSoon: flag.comingSoon ?? false,
        requiredPlan: flag.requiredPlan ?? null,
        category: flag.category,
      },
      update: {},
    });
  }

  for (const [index, route] of REGISTERED_ROUTES.entries()) {
    await prisma.navigationItem.upsert({
      where: { key: route.href.replace(/^\//, "").replace(/\//g, ".") || "dashboard" },
      create: {
        key: route.href.replace(/^\//, "").replace(/\//g, ".") || "dashboard",
        labelKey: route.labelKey,
        href: route.href,
        icon: route.icon,
        position: index,
        visible: true,
      },
      update: {},
    });
  }

  for (const widget of DASHBOARD_WIDGET_DEFAULTS) {
    await prisma.dashboardWidget.upsert({
      where: { key: widget.key },
      create: {
        key: widget.key,
        name: widget.name,
        visible: true,
        position: widget.position,
      },
      update: {},
    });
  }

  defaultsEnsured = true;
  invalidatePlatformCache();
}

function settingMapFromRows(
  rows: { key: string; valueType: string; value: string; draftValue: string | null }[],
  useDraft = false,
) {
  const map: Record<string, unknown> = {};
  for (const row of rows) {
    const raw = useDraft && row.draftValue != null ? row.draftValue : row.value;
    map[row.key] = parseSettingValue(row.valueType as PlatformSettingDef["valueType"], raw);
  }
  for (const def of PLATFORM_SETTING_DEFAULTS) {
    if (!(def.key in map)) map[def.key] = def.defaultValue;
  }
  return map;
}

export async function getPlatformSettings(options?: { category?: string; useDraft?: boolean }) {
  return cached(`settings:${options?.category ?? "all"}:${options?.useDraft ? "d" : "p"}`, async () => {
    await ensurePlatformDefaults();
    const rows = await prisma.platformSetting.findMany({
      where: options?.category ? { category: options.category } : undefined,
    });
    return settingMapFromRows(rows, options?.useDraft);
  });
}

export async function getSetting<T = unknown>(key: string): Promise<T> {
  const all = await getPlatformSettings();
  return all[key] as T;
}

export async function getBrandConfig() {
  const s = await getPlatformSettings({ category: "branding" });
  const general = await getPlatformSettings({ category: "general" });
  return {
    appName: String(general["general.appName"] ?? "MenuFlow"),
    primaryColor: String(s["branding.primaryColor"] ?? "#E53935"),
    secondaryColor: String(s["branding.secondaryColor"] ?? "#0F172A"),
    backgroundColor: String(s["branding.backgroundColor"] ?? "#F8FAFC"),
    textColor: String(s["branding.textColor"] ?? "#0F172A"),
    borderRadius: String(s["branding.borderRadius"] ?? "12px"),
    logoUrl: String(s["branding.logoUrl"] ?? "/brand/menuflow-lockup.png"),
    markUrl: String(s["branding.markUrl"] ?? "/brand/menuflow-mark.png"),
    buttonStyle: String(s["branding.buttonStyle"] ?? "solid"),
  };
}

export async function getFeatureFlags() {
  return cached("flags", async () => {
    await ensurePlatformDefaults();
    return prisma.featureFlag.findMany({ orderBy: [{ category: "asc" }, { name: "asc" }] });
  });
}

export async function getFeatureFlag(key: string) {
  const flags = await getFeatureFlags();
  return flags.find((f) => f.key === key) ?? null;
}

export async function isFeatureEnabled(
  key: string,
  plan?: PlanKey | string | null,
): Promise<{ enabled: boolean; reason?: "disabled" | "plan" | "coming_soon" }> {
  const flag = await getFeatureFlag(key);
  if (!flag) return { enabled: true };
  if (flag.comingSoon) return { enabled: false, reason: "coming_soon" };
  if (!flag.enabled) return { enabled: false, reason: "disabled" };
  if (flag.requiredPlan && plan) {
    const order = PLAN_ORDER as readonly string[];
    const need = order.indexOf(flag.requiredPlan);
    const have = order.indexOf(plan);
    if (need >= 0 && have >= 0 && have < need) {
      return { enabled: false, reason: "plan" };
    }
  }
  return { enabled: true };
}

export async function getNavigationConfig() {
  return cached("nav", async () => {
    await ensurePlatformDefaults();
    return prisma.navigationItem.findMany({ orderBy: { position: "asc" } });
  });
}

export async function getDashboardWidgets() {
  return cached("widgets", async () => {
    await ensurePlatformDefaults();
    return prisma.dashboardWidget.findMany({ orderBy: { position: "asc" } });
  });
}

export async function getActiveAnnouncements() {
  return cached("announcements", async () => {
    const now = new Date();
    return prisma.platformAnnouncement.findMany({
      where: {
        visible: true,
        startsAt: { lte: now },
        OR: [{ endsAt: null }, { endsAt: { gte: now } }],
      },
      orderBy: { startsAt: "desc" },
      take: 10,
    });
  });
}

export async function getMaintenanceConfig() {
  const s = await getPlatformSettings({ category: "maintenance" });
  return {
    enabled: Boolean(s["maintenance.enabled"]),
    title: String(s["maintenance.title"] ?? "Maintenance"),
    description: String(s["maintenance.description"] ?? ""),
    estimatedReturn: String(s["maintenance.estimatedReturn"] ?? ""),
    showLogo: Boolean(s["maintenance.showLogo"]),
    allowAdminAccess: Boolean(s["maintenance.allowAdminAccess"] ?? true),
  };
}

export async function getRegistrationConfig() {
  const s = await getPlatformSettings({ category: "security" });
  return {
    allowNew: Boolean(s["registration.allowNew"] ?? true),
    requireEmailVerification: Boolean(s["registration.requireEmailVerification"]),
    allowGoogleLogin: Boolean(s["registration.allowGoogleLogin"] ?? true),
    allowRestaurantCreation: Boolean(s["registration.allowRestaurantCreation"] ?? true),
    disabledMessage: String(
      s["registration.disabledMessage"] ?? "Les inscriptions sont temporairement fermées.",
    ),
  };
}

export async function getWhatsAppConfig() {
  const s = await getPlatformSettings({ category: "whatsapp" });
  return {
    enabled: Boolean(s["whatsapp.enabled"] ?? true),
    defaultCountryCode: String(s["whatsapp.defaultCountryCode"] ?? "212"),
    askCustomerName: Boolean(s["whatsapp.askCustomerName"] ?? true),
    askTableNumber: Boolean(s["whatsapp.askTableNumber"] ?? true),
    askNotes: Boolean(s["whatsapp.askNotes"] ?? true),
    showCustomerPhone: Boolean(s["whatsapp.showCustomerPhone"] ?? true),
    orderTemplate: String(s["whatsapp.orderTemplate"] ?? ""),
  };
}

export async function getPublicMenuConfig() {
  const s = await getPlatformSettings({ category: "publicMenu" });
  return {
    showPoweredBy: Boolean(s["publicMenu.showPoweredBy"] ?? true),
    allowSearch: Boolean(s["publicMenu.allowSearch"] ?? true),
    allowCart: Boolean(s["publicMenu.allowCart"] ?? true),
    allowWhatsAppOrdering: Boolean(s["publicMenu.allowWhatsAppOrdering"] ?? true),
    showAddress: Boolean(s["publicMenu.showAddress"] ?? true),
    showPhone: Boolean(s["publicMenu.showPhone"] ?? true),
    showOpeningHours: Boolean(s["publicMenu.showOpeningHours"] ?? true),
    showProductImages: Boolean(s["publicMenu.showProductImages"] ?? true),
  };
}

export async function getQrPlatformConfig() {
  const s = await getPlatformSettings({ category: "qr" });
  const size = Number(s["qr.defaultSize"] ?? 512);
  return {
    enabled: Boolean(s["qr.enabled"] ?? true),
    logoInside: Boolean(s["qr.logoInside"] ?? true),
    defaultColor: String(s["qr.defaultColor"] ?? "#0F172A"),
    defaultBackground: String(s["qr.defaultBackground"] ?? "#FFFFFF"),
    errorCorrection: String(s["qr.errorCorrection"] ?? "M"),
    defaultSize: Number.isFinite(size) ? Math.min(1024, Math.max(128, size)) : 512,
  };
}

export async function updatePlatformSettings(
  updates: { key: string; value: unknown; saveAsDraft?: boolean }[],
  adminUserId?: string | null,
) {
  const errors: string[] = [];
  for (const update of updates) {
    const def = PLATFORM_SETTING_DEFAULTS.find((d) => d.key === update.key);
    const existing = await prisma.platformSetting.findUnique({ where: { key: update.key } });
    if (!existing && !def) {
      errors.push(`Unknown setting: ${update.key}`);
      continue;
    }
    const valueType = (existing?.valueType || def?.valueType || "string") as PlatformSettingDef["valueType"];

    if (update.key === "whatsapp.orderTemplate" && typeof update.value === "string") {
      const required = ["restaurantName", "items", "total"];
      const missing = missingRequiredVariables(update.value, required);
      if (missing.length) {
        errors.push(`WhatsApp template requires {${missing.join("}, {")}}.`);
        continue;
      }
    }

    if (update.key === "branding.primaryColor" || update.key === "branding.secondaryColor") {
      if (typeof update.value === "string" && !/^#[0-9A-Fa-f]{6}$/.test(update.value)) {
        errors.push(`${update.key} must be a hex color like #E53935`);
        continue;
      }
    }

    if (update.key === "qr.defaultSize") {
      const n = Number(update.value);
      if (!Number.isFinite(n) || n < 128 || n > 1024) {
        errors.push("QR size must be between 128 and 1024");
        continue;
      }
    }

    let serialized: string;
    if (valueType === "boolean") serialized = update.value ? "true" : "false";
    else if (valueType === "number") serialized = String(Number(update.value));
    else if (valueType === "json") serialized = JSON.stringify(update.value);
    else serialized = String(update.value ?? "");

    const oldValue = existing?.value ?? (def ? serializeSettingValue(def.valueType, def.defaultValue as never) : "");

    await prisma.platformSetting.upsert({
      where: { key: update.key },
      create: {
        key: update.key,
        category: def?.category ?? "general",
        valueType,
        value: update.saveAsDraft ? (def ? serializeSettingValue(def.valueType, def.defaultValue as never) : "") : serialized,
        draftValue: update.saveAsDraft ? serialized : null,
        description: def?.description ?? "",
        updatedBy: adminUserId ?? null,
      },
      update: update.saveAsDraft
        ? { draftValue: serialized, updatedBy: adminUserId ?? null }
        : { value: serialized, draftValue: null, updatedBy: adminUserId ?? null },
    });

    await writeAuditLog({
      adminUserId,
      action: update.saveAsDraft ? "draft_setting" : "update_setting",
      resourceType: "platform_setting",
      resourceId: update.key,
      oldValue,
      newValue: serialized,
    });
  }

  invalidatePlatformCache();
  return { ok: errors.length === 0, errors };
}

export async function updateFeatureFlag(
  key: string,
  data: Partial<{
    enabled: boolean;
    beta: boolean;
    comingSoon: boolean;
    requiredPlan: string | null;
    name: string;
    description: string;
  }>,
  adminUserId?: string | null,
) {
  const existing = await prisma.featureFlag.findUnique({ where: { key } });
  if (!existing) return { ok: false as const, errors: ["Feature flag introuvable."] };

  const updated = await prisma.featureFlag.update({
    where: { key },
    data: { ...data, updatedBy: adminUserId ?? null },
  });

  await writeAuditLog({
    adminUserId,
    action: "update_feature_flag",
    resourceType: "feature_flag",
    resourceId: key,
    oldValue: existing,
    newValue: updated,
  });
  invalidatePlatformCache();
  return { ok: true as const, flag: updated };
}

export async function updateNavigationItem(
  id: string,
  data: Partial<{
    visible: boolean;
    position: number;
    icon: string;
    requiredPlan: string | null;
    requiredFlag: string | null;
    labelKey: string;
  }>,
  adminUserId?: string | null,
) {
  const existing = await prisma.navigationItem.findUnique({ where: { id } });
  if (!existing) return { ok: false as const, errors: ["Navigation item introuvable."] };

  // Only allow registered routes — href is immutable after seed.
  if (!REGISTERED_ROUTES.some((r) => r.href === existing.href)) {
    return { ok: false as const, errors: ["Route non autorisée."] };
  }

  const updated = await prisma.navigationItem.update({
    where: { id },
    data: { ...data, updatedBy: adminUserId ?? null },
  });

  await writeAuditLog({
    adminUserId,
    action: "update_navigation",
    resourceType: "navigation_item",
    resourceId: id,
    oldValue: existing,
    newValue: updated,
  });
  invalidatePlatformCache();
  return { ok: true as const, item: updated };
}

export async function reorderNavigation(
  orderedIds: string[],
  adminUserId?: string | null,
) {
  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.navigationItem.update({
        where: { id },
        data: { position: index, updatedBy: adminUserId ?? null },
      }),
    ),
  );
  await writeAuditLog({
    adminUserId,
    action: "reorder_navigation",
    resourceType: "navigation_item",
    newValue: orderedIds,
  });
  invalidatePlatformCache();
  return { ok: true as const };
}

export async function updateDashboardWidget(
  key: string,
  data: Partial<{ visible: boolean; position: number }>,
  adminUserId?: string | null,
) {
  const existing = await prisma.dashboardWidget.findUnique({ where: { key } });
  if (!existing) return { ok: false as const, errors: ["Widget introuvable."] };
  if (!DASHBOARD_WIDGET_DEFAULTS.some((w) => w.key === key)) {
    return { ok: false as const, errors: ["Widget non enregistré."] };
  }
  const updated = await prisma.dashboardWidget.update({
    where: { key },
    data: { ...data, updatedBy: adminUserId ?? null },
  });
  await writeAuditLog({
    adminUserId,
    action: "update_widget",
    resourceType: "dashboard_widget",
    resourceId: key,
    oldValue: existing,
    newValue: updated,
  });
  invalidatePlatformCache();
  return { ok: true as const, widget: updated };
}

export async function createAnnouncement(
  data: {
    title: string;
    message: string;
    type?: string;
    startsAt?: string;
    endsAt?: string | null;
    visible?: boolean;
  },
  adminUserId?: string | null,
) {
  const allowed = ["info", "success", "warning", "maintenance", "update"];
  const type = allowed.includes(data.type ?? "") ? data.type! : "info";
  const row = await prisma.platformAnnouncement.create({
    data: {
      title: data.title.trim(),
      message: data.message.trim(),
      type,
      startsAt: data.startsAt ? new Date(data.startsAt) : new Date(),
      endsAt: data.endsAt ? new Date(data.endsAt) : null,
      visible: data.visible ?? true,
      createdBy: adminUserId ?? null,
    },
  });
  await writeAuditLog({
    adminUserId,
    action: "create_announcement",
    resourceType: "announcement",
    resourceId: row.id,
    newValue: row,
  });
  invalidatePlatformCache();
  return row;
}

export async function updateAnnouncement(
  id: string,
  data: Partial<{
    title: string;
    message: string;
    type: string;
    startsAt: string;
    endsAt: string | null;
    visible: boolean;
  }>,
  adminUserId?: string | null,
) {
  const existing = await prisma.platformAnnouncement.findUnique({ where: { id } });
  if (!existing) return { ok: false as const, errors: ["Annonce introuvable."] };
  const updated = await prisma.platformAnnouncement.update({
    where: { id },
    data: {
      title: data.title?.trim(),
      message: data.message?.trim(),
      type: data.type,
      startsAt: data.startsAt ? new Date(data.startsAt) : undefined,
      endsAt: data.endsAt === null ? null : data.endsAt ? new Date(data.endsAt) : undefined,
      visible: data.visible,
    },
  });
  await writeAuditLog({
    adminUserId,
    action: "update_announcement",
    resourceType: "announcement",
    resourceId: id,
    oldValue: existing,
    newValue: updated,
  });
  invalidatePlatformCache();
  return { ok: true as const, announcement: updated };
}

export async function snapshotConfiguration(label: string, adminUserId?: string | null, note?: string) {
  await ensurePlatformDefaults();
  const [settings, flags, nav, widgets, announcements] = await Promise.all([
    prisma.platformSetting.findMany(),
    prisma.featureFlag.findMany(),
    prisma.navigationItem.findMany(),
    prisma.dashboardWidget.findMany(),
    prisma.platformAnnouncement.findMany(),
  ]);
  const snapshot = { settings, flags, nav, widgets, announcements, at: new Date().toISOString() };
  const version = await prisma.configurationVersion.create({
    data: {
      label,
      note: note ?? null,
      snapshotJson: JSON.stringify(snapshot),
      createdBy: adminUserId ?? null,
    },
  });
  await writeAuditLog({
    adminUserId,
    action: "snapshot_config",
    resourceType: "configuration_version",
    resourceId: version.id,
    newValue: { label },
  });
  return version;
}

export async function listConfigurationVersions(limit = 30) {
  return prisma.configurationVersion.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    select: { id: true, label: true, note: true, createdBy: true, createdAt: true },
  });
}

export async function restoreConfigurationVersion(versionId: string, adminUserId?: string | null) {
  const version = await prisma.configurationVersion.findUnique({ where: { id: versionId } });
  if (!version) return { ok: false as const, errors: ["Version introuvable."] };

  // Snapshot current state before restore for safety.
  await snapshotConfiguration(`Auto backup before restore ${version.label}`, adminUserId, "pre-restore");

  const snap = JSON.parse(version.snapshotJson) as {
    settings: { key: string; category: string; valueType: string; value: string; description: string }[];
    flags: {
      key: string;
      name: string;
      description: string;
      enabled: boolean;
      beta: boolean;
      comingSoon: boolean;
      requiredPlan: string | null;
      category: string;
    }[];
    nav: {
      key: string;
      labelKey: string;
      href: string;
      icon: string;
      position: number;
      visible: boolean;
      requiredPlan: string | null;
      requiredFlag: string | null;
    }[];
    widgets: { key: string; name: string; visible: boolean; position: number }[];
  };

  await prisma.$transaction(async (tx) => {
    for (const s of snap.settings ?? []) {
      await tx.platformSetting.upsert({
        where: { key: s.key },
        create: {
          key: s.key,
          category: s.category,
          valueType: s.valueType,
          value: s.value,
          description: s.description ?? "",
          updatedBy: adminUserId ?? null,
        },
        update: { value: s.value, draftValue: null, updatedBy: adminUserId ?? null },
      });
    }
    for (const f of snap.flags ?? []) {
      await tx.featureFlag.upsert({
        where: { key: f.key },
        create: { ...f, updatedBy: adminUserId ?? null },
        update: {
          enabled: f.enabled,
          beta: f.beta,
          comingSoon: f.comingSoon,
          requiredPlan: f.requiredPlan,
          updatedBy: adminUserId ?? null,
        },
      });
    }
    for (const n of snap.nav ?? []) {
      await tx.navigationItem.upsert({
        where: { key: n.key },
        create: { ...n, updatedBy: adminUserId ?? null },
        update: {
          visible: n.visible,
          position: n.position,
          icon: n.icon,
          requiredPlan: n.requiredPlan,
          requiredFlag: n.requiredFlag,
          labelKey: n.labelKey,
          updatedBy: adminUserId ?? null,
        },
      });
    }
    for (const w of snap.widgets ?? []) {
      await tx.dashboardWidget.upsert({
        where: { key: w.key },
        create: { ...w, updatedBy: adminUserId ?? null },
        update: { visible: w.visible, position: w.position, updatedBy: adminUserId ?? null },
      });
    }
  });

  await writeAuditLog({
    adminUserId,
    action: "restore_config",
    resourceType: "configuration_version",
    resourceId: versionId,
    newValue: { label: version.label },
  });
  invalidatePlatformCache();
  return { ok: true as const };
}

export async function listAuditLogs(filters?: {
  q?: string;
  action?: string;
  resourceType?: string;
  adminUserId?: string;
  from?: string;
  to?: string;
  take?: number;
}) {
  const take = Math.min(filters?.take ?? 100, 300);
  return prisma.adminAuditLog.findMany({
    where: {
      ...(filters?.action ? { action: filters.action } : {}),
      ...(filters?.resourceType ? { resourceType: filters.resourceType } : {}),
      ...(filters?.adminUserId ? { adminUserId: filters.adminUserId } : {}),
      ...(filters?.from || filters?.to
        ? {
            createdAt: {
              ...(filters.from ? { gte: new Date(filters.from) } : {}),
              ...(filters.to ? { lte: new Date(filters.to) } : {}),
            },
          }
        : {}),
      ...(filters?.q
        ? {
            OR: [
              { action: { contains: filters.q } },
              { resourceType: { contains: filters.q } },
              { resourceId: { contains: filters.q } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take,
  });
}

export async function getLanguageConfig() {
  const s = await getPlatformSettings({ category: "languages" });
  const defaultLang = String(s["languages.default"] ?? "fr");
  const fallback = String(s["languages.fallback"] ?? "fr");
  const darijaDir = String(s["languages.darijaDirection"] ?? "rtl") === "ltr" ? "ltr" : "rtl";
  return {
    fr: Boolean(s["languages.fr"] ?? true),
    en: Boolean(s["languages.en"] ?? true),
    ar: Boolean(s["languages.ar"] ?? true),
    darija: Boolean(s["languages.darija"] ?? true),
    default: defaultLang,
    fallback,
    darijaDirection: darijaDir as "ltr" | "rtl",
  };
}

export async function getPlatformConfigBundle() {
  const [settings, flags, nav, widgets, announcements, brand, maintenance, registration] =
    await Promise.all([
      getPlatformSettings(),
      getFeatureFlags(),
      getNavigationConfig(),
      getDashboardWidgets(),
      prisma.platformAnnouncement.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
      getBrandConfig(),
      getMaintenanceConfig(),
      getRegistrationConfig(),
    ]);
  return { settings, flags, nav, widgets, announcements, brand, maintenance, registration };
}

export { extractVariables };
