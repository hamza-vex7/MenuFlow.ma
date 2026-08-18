import { prisma } from "@/lib/db/prisma";
import { writeAuditLog } from "@/services/platform-config";
import {
  DEFAULT_DARK_TOKENS,
  DEFAULT_LIGHT_TOKENS,
  THEME_PRESETS,
  auditContrast,
  defaultTokens,
  sanitizeTokens,
  themeToCss,
  tokensFromPreset,
  type ThemeTokens,
} from "@/content/theme-defaults";

export type ResolvedTheme = {
  id: string | null;
  slug: string;
  name: string;
  light: ThemeTokens;
  dark: ThemeTokens;
  css: string;
  hasDraft: boolean;
  updatedAt: string | null;
};

const CACHE_TTL_MS = 8_000;
let activeCache: { at: number; value: ResolvedTheme } | null = null;

export function invalidateThemeCache() {
  activeCache = null;
}

function parseTokens(raw: string | null | undefined, mode: "light" | "dark"): ThemeTokens {
  if (!raw) return defaultTokens(mode);
  try {
    return sanitizeTokens(JSON.parse(raw), mode).tokens;
  } catch {
    return defaultTokens(mode);
  }
}

function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || `theme-${Date.now().toString(36)}`
  );
}

async function uniqueSlug(base: string) {
  let slug = slugify(base);
  let n = 2;
  while (await prisma.theme.findUnique({ where: { slug } })) {
    slug = `${slugify(base)}-${n++}`;
  }
  return slug;
}

/** Seeds the built-in presets once and guarantees exactly one active theme. */
export async function ensureThemeDefaults() {
  const count = await prisma.theme.count();
  if (count === 0) {
    for (const preset of THEME_PRESETS) {
      await prisma.theme.create({
        data: {
          slug: preset.slug,
          name: preset.name,
          description: preset.description,
          lightTokens: JSON.stringify(tokensFromPreset(preset, "light")),
          darkTokens: JSON.stringify(tokensFromPreset(preset, "dark")),
          isPreset: true,
          isActive: preset.slug === "menuflow-red",
        },
      });
    }
    invalidateThemeCache();
    return;
  }

  const active = await prisma.theme.count({ where: { isActive: true } });
  if (active === 0) {
    const fallback =
      (await prisma.theme.findUnique({ where: { slug: "menuflow-red" } })) ??
      (await prisma.theme.findFirst({ orderBy: { createdAt: "asc" } }));
    if (fallback) {
      await prisma.theme.update({ where: { id: fallback.id }, data: { isActive: true } });
      invalidateThemeCache();
    }
  }
}

/** The published theme powering the dashboard. Falls back to code defaults. */
export async function getActiveTheme(): Promise<ResolvedTheme> {
  if (activeCache && Date.now() - activeCache.at < CACHE_TTL_MS) return activeCache.value;

  let row: Awaited<ReturnType<typeof prisma.theme.findFirst>> = null;
  try {
    await ensureThemeDefaults();
    row = await prisma.theme.findFirst({ where: { isActive: true } });
  } catch {
    row = null;
  }

  const light = row ? parseTokens(row.lightTokens, "light") : { ...DEFAULT_LIGHT_TOKENS };
  const dark = row ? parseTokens(row.darkTokens, "dark") : { ...DEFAULT_DARK_TOKENS };

  const value: ResolvedTheme = {
    id: row?.id ?? null,
    slug: row?.slug ?? "menuflow-red",
    name: row?.name ?? "MenuFlow Red",
    light,
    dark,
    css: themeToCss(light, dark),
    hasDraft: Boolean(row?.draftLight || row?.draftDark),
    updatedAt: row?.updatedAt.toISOString() ?? null,
  };

  activeCache = { at: Date.now(), value };
  return value;
}

/** Theme including unpublished draft edits — used by the admin preview only. */
export async function getThemeForPreview(themeId: string): Promise<ResolvedTheme | null> {
  const row = await prisma.theme.findUnique({ where: { id: themeId } });
  if (!row) return null;
  const light = parseTokens(row.draftLight ?? row.lightTokens, "light");
  const dark = parseTokens(row.draftDark ?? row.darkTokens, "dark");
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    light,
    dark,
    css: themeToCss(light, dark),
    hasDraft: Boolean(row.draftLight || row.draftDark),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listThemes() {
  await ensureThemeDefaults();
  const rows = await prisma.theme.findMany({
    orderBy: [{ isActive: "desc" }, { isPreset: "desc" }, { name: "asc" }],
    include: { _count: { select: { versions: true } } },
  });
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    isActive: row.isActive,
    isPreset: row.isPreset,
    hasDraft: Boolean(row.draftLight || row.draftDark),
    versionCount: row._count.versions,
    light: parseTokens(row.lightTokens, "light"),
    dark: parseTokens(row.darkTokens, "dark"),
    draftLight: row.draftLight ? parseTokens(row.draftLight, "light") : null,
    draftDark: row.draftDark ? parseTokens(row.draftDark, "dark") : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export type ThemeSummary = Awaited<ReturnType<typeof listThemes>>[number];

export async function createTheme(
  input: { name: string; description?: string; light?: unknown; dark?: unknown; fromPreset?: string },
  adminUserId?: string | null,
) {
  const name = (input.name ?? "").trim();
  if (name.length < 2) return { ok: false as const, errors: ["Nom de thème trop court."] };

  let light: ThemeTokens;
  let dark: ThemeTokens;
  const errors: string[] = [];

  const preset = THEME_PRESETS.find((p) => p.slug === input.fromPreset);
  if (preset) {
    light = tokensFromPreset(preset, "light");
    dark = tokensFromPreset(preset, "dark");
  } else {
    const l = sanitizeTokens(input.light ?? {}, "light");
    const d = sanitizeTokens(input.dark ?? {}, "dark");
    light = l.tokens;
    dark = d.tokens;
    errors.push(...l.errors, ...d.errors);
  }
  if (errors.length) return { ok: false as const, errors };

  const theme = await prisma.theme.create({
    data: {
      slug: await uniqueSlug(name),
      name,
      description: (input.description ?? "").trim(),
      lightTokens: JSON.stringify(light),
      darkTokens: JSON.stringify(dark),
      createdBy: adminUserId ?? null,
      updatedBy: adminUserId ?? null,
    },
  });

  await writeAuditLog({
    adminUserId,
    action: "create_theme",
    resourceType: "theme",
    resourceId: theme.id,
    newValue: { name, slug: theme.slug },
  });
  return { ok: true as const, theme };
}

/**
 * Writes token edits. `publish: false` stores them as a draft so production
 * keeps serving the published tokens until the admin publishes.
 */
export async function saveThemeTokens(
  themeId: string,
  input: { light?: unknown; dark?: unknown; publish?: boolean; name?: string; description?: string },
  adminUserId?: string | null,
) {
  const existing = await prisma.theme.findUnique({ where: { id: themeId } });
  if (!existing) return { ok: false as const, errors: ["Thème introuvable."] };

  const errors: string[] = [];
  let light: ThemeTokens | undefined;
  let dark: ThemeTokens | undefined;

  if (input.light !== undefined) {
    const res = sanitizeTokens(input.light, "light");
    errors.push(...res.errors);
    light = res.tokens;
  }
  if (input.dark !== undefined) {
    const res = sanitizeTokens(input.dark, "dark");
    errors.push(...res.errors);
    dark = res.tokens;
  }
  if (errors.length) return { ok: false as const, errors };

  const publish = input.publish !== false;

  if (publish) {
    // Keep the previous published tokens recoverable before overwriting.
    await prisma.themeVersion.create({
      data: {
        themeId: existing.id,
        label: `Avant publication ${new Date().toISOString().slice(0, 16).replace("T", " ")}`,
        lightTokens: existing.lightTokens,
        darkTokens: existing.darkTokens,
        createdBy: adminUserId ?? null,
      },
    });
  }

  const updated = await prisma.theme.update({
    where: { id: themeId },
    data: {
      name: input.name?.trim() || undefined,
      description: input.description?.trim(),
      ...(publish
        ? {
            lightTokens: light ? JSON.stringify(light) : existing.lightTokens,
            darkTokens: dark ? JSON.stringify(dark) : existing.darkTokens,
            draftLight: null,
            draftDark: null,
          }
        : {
            draftLight: light ? JSON.stringify(light) : existing.draftLight,
            draftDark: dark ? JSON.stringify(dark) : existing.draftDark,
          }),
      updatedBy: adminUserId ?? null,
    },
  });

  await writeAuditLog({
    adminUserId,
    action: publish ? "publish_theme" : "draft_theme",
    resourceType: "theme",
    resourceId: themeId,
    oldValue: { light: existing.lightTokens, dark: existing.darkTokens },
    newValue: { light: updated.lightTokens, dark: updated.darkTokens },
  });

  invalidateThemeCache();
  return { ok: true as const, theme: updated };
}

export async function discardThemeDraft(themeId: string, adminUserId?: string | null) {
  const existing = await prisma.theme.findUnique({ where: { id: themeId } });
  if (!existing) return { ok: false as const, errors: ["Thème introuvable."] };
  await prisma.theme.update({
    where: { id: themeId },
    data: { draftLight: null, draftDark: null, updatedBy: adminUserId ?? null },
  });
  await writeAuditLog({
    adminUserId,
    action: "discard_theme_draft",
    resourceType: "theme",
    resourceId: themeId,
  });
  invalidateThemeCache();
  return { ok: true as const };
}

export async function activateTheme(themeId: string, adminUserId?: string | null) {
  const theme = await prisma.theme.findUnique({ where: { id: themeId } });
  if (!theme) return { ok: false as const, errors: ["Thème introuvable."] };

  await prisma.$transaction([
    prisma.theme.updateMany({ where: { isActive: true }, data: { isActive: false } }),
    prisma.theme.update({ where: { id: themeId }, data: { isActive: true } }),
  ]);

  await writeAuditLog({
    adminUserId,
    action: "activate_theme",
    resourceType: "theme",
    resourceId: themeId,
    newValue: { slug: theme.slug, name: theme.name },
  });
  invalidateThemeCache();
  return { ok: true as const };
}

export async function duplicateTheme(themeId: string, adminUserId?: string | null) {
  const source = await prisma.theme.findUnique({ where: { id: themeId } });
  if (!source) return { ok: false as const, errors: ["Thème introuvable."] };
  const name = `${source.name} (copie)`;
  const copy = await prisma.theme.create({
    data: {
      slug: await uniqueSlug(name),
      name,
      description: source.description,
      lightTokens: source.lightTokens,
      darkTokens: source.darkTokens,
      createdBy: adminUserId ?? null,
    },
  });
  await writeAuditLog({
    adminUserId,
    action: "duplicate_theme",
    resourceType: "theme",
    resourceId: copy.id,
    newValue: { from: source.slug, to: copy.slug },
  });
  return { ok: true as const, theme: copy };
}

export async function renameTheme(
  themeId: string,
  name: string,
  description: string | undefined,
  adminUserId?: string | null,
) {
  const trimmed = name.trim();
  if (trimmed.length < 2) return { ok: false as const, errors: ["Nom trop court."] };
  const existing = await prisma.theme.findUnique({ where: { id: themeId } });
  if (!existing) return { ok: false as const, errors: ["Thème introuvable."] };
  const updated = await prisma.theme.update({
    where: { id: themeId },
    data: { name: trimmed, description: description?.trim(), updatedBy: adminUserId ?? null },
  });
  await writeAuditLog({
    adminUserId,
    action: "rename_theme",
    resourceType: "theme",
    resourceId: themeId,
    oldValue: { name: existing.name },
    newValue: { name: updated.name },
  });
  invalidateThemeCache();
  return { ok: true as const, theme: updated };
}

export async function deleteTheme(themeId: string, adminUserId?: string | null) {
  const theme = await prisma.theme.findUnique({ where: { id: themeId } });
  if (!theme) return { ok: false as const, errors: ["Thème introuvable."] };
  if (theme.isActive) return { ok: false as const, errors: ["Impossible de supprimer le thème actif."] };
  if (theme.isPreset) return { ok: false as const, errors: ["Les thèmes prédéfinis ne peuvent pas être supprimés."] };

  await prisma.theme.delete({ where: { id: themeId } });
  await writeAuditLog({
    adminUserId,
    action: "delete_theme",
    resourceType: "theme",
    resourceId: themeId,
    oldValue: { slug: theme.slug, name: theme.name },
  });
  invalidateThemeCache();
  return { ok: true as const };
}

export async function snapshotTheme(
  themeId: string,
  label: string,
  note: string | undefined,
  adminUserId?: string | null,
) {
  const theme = await prisma.theme.findUnique({ where: { id: themeId } });
  if (!theme) return { ok: false as const, errors: ["Thème introuvable."] };
  const version = await prisma.themeVersion.create({
    data: {
      themeId,
      label: label.trim() || `Version ${new Date().toISOString().slice(0, 16).replace("T", " ")}`,
      note: note?.trim() || null,
      lightTokens: theme.lightTokens,
      darkTokens: theme.darkTokens,
      createdBy: adminUserId ?? null,
    },
  });
  await writeAuditLog({
    adminUserId,
    action: "snapshot_theme",
    resourceType: "theme_version",
    resourceId: version.id,
    newValue: { themeId, label: version.label },
  });
  return { ok: true as const, version };
}

export async function listThemeVersions(themeId: string, limit = 30) {
  return prisma.themeVersion.findMany({
    where: { themeId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function restoreThemeVersion(versionId: string, adminUserId?: string | null) {
  const version = await prisma.themeVersion.findUnique({ where: { id: versionId } });
  if (!version) return { ok: false as const, errors: ["Version introuvable."] };
  const theme = await prisma.theme.findUnique({ where: { id: version.themeId } });
  if (!theme) return { ok: false as const, errors: ["Thème introuvable."] };

  // Safety net: the state we are about to replace stays recoverable.
  await prisma.themeVersion.create({
    data: {
      themeId: theme.id,
      label: `Avant restauration de « ${version.label} »`,
      note: "pre-restore",
      lightTokens: theme.lightTokens,
      darkTokens: theme.darkTokens,
      createdBy: adminUserId ?? null,
    },
  });

  await prisma.theme.update({
    where: { id: theme.id },
    data: {
      lightTokens: version.lightTokens,
      darkTokens: version.darkTokens,
      draftLight: null,
      draftDark: null,
      updatedBy: adminUserId ?? null,
    },
  });

  await writeAuditLog({
    adminUserId,
    action: "restore_theme_version",
    resourceType: "theme_version",
    resourceId: versionId,
    newValue: { themeId: theme.id, label: version.label },
  });
  invalidateThemeCache();
  return { ok: true as const };
}

export async function resetThemeToDefaults(themeId: string, adminUserId?: string | null) {
  const theme = await prisma.theme.findUnique({ where: { id: themeId } });
  if (!theme) return { ok: false as const, errors: ["Thème introuvable."] };

  await prisma.themeVersion.create({
    data: {
      themeId,
      label: "Avant réinitialisation complète",
      note: "pre-reset",
      lightTokens: theme.lightTokens,
      darkTokens: theme.darkTokens,
      createdBy: adminUserId ?? null,
    },
  });

  await prisma.theme.update({
    where: { id: themeId },
    data: {
      lightTokens: JSON.stringify(DEFAULT_LIGHT_TOKENS),
      darkTokens: JSON.stringify(DEFAULT_DARK_TOKENS),
      draftLight: null,
      draftDark: null,
      updatedBy: adminUserId ?? null,
    },
  });

  await writeAuditLog({
    adminUserId,
    action: "reset_theme",
    resourceType: "theme",
    resourceId: themeId,
  });
  invalidateThemeCache();
  return { ok: true as const };
}

export type ThemeExport = {
  menuflowTheme: 1;
  name: string;
  description: string;
  light: ThemeTokens;
  dark: ThemeTokens;
};

export async function exportTheme(themeId: string): Promise<ThemeExport | null> {
  const theme = await prisma.theme.findUnique({ where: { id: themeId } });
  if (!theme) return null;
  return {
    menuflowTheme: 1,
    name: theme.name,
    description: theme.description,
    light: parseTokens(theme.lightTokens, "light"),
    dark: parseTokens(theme.darkTokens, "dark"),
  };
}

/** Imports a JSON payload as a new theme. Unknown keys are discarded. */
export async function importTheme(payload: unknown, adminUserId?: string | null) {
  if (!payload || typeof payload !== "object") {
    return { ok: false as const, errors: ["JSON invalide."] };
  }
  const data = payload as Partial<ThemeExport>;
  if (data.menuflowTheme !== 1) {
    return { ok: false as const, errors: ['Format non reconnu (champ "menuflowTheme": 1 requis).'] };
  }
  const name = String(data.name ?? "").trim() || "Thème importé";
  const light = sanitizeTokens(data.light ?? {}, "light");
  const dark = sanitizeTokens(data.dark ?? {}, "dark");
  if (light.errors.length || dark.errors.length) {
    return { ok: false as const, errors: [...light.errors, ...dark.errors].slice(0, 8) };
  }

  const theme = await prisma.theme.create({
    data: {
      slug: await uniqueSlug(name),
      name,
      description: String(data.description ?? "").trim(),
      lightTokens: JSON.stringify(light.tokens),
      darkTokens: JSON.stringify(dark.tokens),
      createdBy: adminUserId ?? null,
    },
  });
  await writeAuditLog({
    adminUserId,
    action: "import_theme",
    resourceType: "theme",
    resourceId: theme.id,
    newValue: { name, slug: theme.slug },
  });
  return { ok: true as const, theme };
}

export { auditContrast };
