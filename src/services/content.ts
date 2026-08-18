import { prisma } from "@/lib/db/prisma";
import {
  CONTENT_DEFAULTS,
  CONTENT_DEFAULT_MAP,
  getDefaultValue,
  type ContentCategory,
} from "@/content/defaults";
import {
  defaultLocale,
  isLocale,
  resolveLocale,
  type Locale,
} from "@/lib/i18n-locales";
import {
  extractVariables,
  interpolate,
  missingRequiredVariables,
  sanitizeRichText,
} from "@/lib/content-utils";

export type ContentStatus = "draft" | "published";

export type ResolvedContent = {
  key: string;
  locale: Locale;
  value: string;
  category: ContentCategory | string;
  description: string;
  format: "plain" | "rich";
  status: ContentStatus;
  source: "database" | "default";
  draftValue?: string | null;
  id?: string;
  updatedAt?: string;
  variables: string[];
};

type CacheBucket = { at: number; byKey: Map<string, string> };

const cacheByLocale = new Map<string, CacheBucket>();
const CACHE_TTL_MS = 8_000;

export const CONTENT_PERMISSIONS = [
  "content.view",
  "content.create",
  "content.edit",
  "content.publish",
  "content.restore",
  "content.export",
] as const;

export type ContentPermission = (typeof CONTENT_PERMISSIONS)[number];

/** Platform ADMIN has full CMS permissions. */
export function adminContentPermissions(role: string): ContentPermission[] {
  return role === "ADMIN" ? [...CONTENT_PERMISSIONS] : [];
}

export function invalidateContentCache(locale?: Locale) {
  if (locale) cacheByLocale.delete(locale);
  else cacheByLocale.clear();
}

async function loadPublishedMap(locale: Locale): Promise<Map<string, string>> {
  const cached = cacheByLocale.get(locale);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.byKey;

  const rows = await prisma.contentTranslation.findMany({
    where: { locale, isActive: true, status: "published" },
    select: { key: true, value: true },
  });
  const byKey = new Map(rows.map((r) => [r.key, r.value]));
  cacheByLocale.set(locale, { at: Date.now(), byKey });
  return byKey;
}

/**
 * Resolve a content key with fallback:
 * locale → French → code default → key itself (never undefined).
 */
export async function resolveContent(
  key: string,
  locale: Locale = defaultLocale,
  options?: { includeDraft?: boolean },
): Promise<string> {
  try {
    if (options?.includeDraft) {
      const row = await prisma.contentTranslation.findUnique({
        where: { key_locale: { key, locale } },
      });
      if (row?.draftValue) return row.draftValue;
      if (row?.value) return row.value;
    }

    const map = await loadPublishedMap(locale);
    const hit = map.get(key);
    if (hit != null && hit !== "") return hit;

    if (locale !== "fr") {
      const frMap = await loadPublishedMap("fr");
      const frHit = frMap.get(key);
      if (frHit != null && frHit !== "") return frHit;
    }
  } catch {
    // DB unavailable → code defaults
  }

  return getDefaultValue(key, locale) ?? getDefaultValue(key, "fr") ?? key;
}

export async function t(
  key: string,
  locale: Locale = defaultLocale,
  vars?: Record<string, string | number | null | undefined>,
) {
  const raw = await resolveContent(key, locale);
  return interpolate(raw, vars);
}

export async function getContentDictionary(locale: Locale = defaultLocale) {
  const map = await loadPublishedMap(locale);
  const frMap = locale === "fr" ? map : await loadPublishedMap("fr");
  const dict: Record<string, string> = {};
  for (const item of CONTENT_DEFAULTS) {
    dict[item.key] =
      map.get(item.key) ?? frMap.get(item.key) ?? item.values[locale] ?? item.values.fr;
  }
  for (const [key, value] of map) {
    if (!(key in dict)) dict[key] = value;
  }
  return dict;
}

export async function listContentEntries(filters?: {
  locale?: Locale;
  category?: string;
  status?: string;
  q?: string;
}) {
  const locale = resolveLocale(filters?.locale);
  const rows = await prisma.contentTranslation.findMany({
    where: {
      locale,
      ...(filters?.category && filters.category !== "all" ? { category: filters.category } : {}),
      ...(filters?.status && filters.status !== "all" ? { status: filters.status } : {}),
    },
    orderBy: [{ category: "asc" }, { key: "asc" }],
  });

  const byKey = new Map(rows.map((r) => [r.key, r]));
  const merged: ResolvedContent[] = CONTENT_DEFAULTS.filter((d) => {
    if (filters?.category && filters.category !== "all" && d.category !== filters.category) {
      return false;
    }
    return true;
  }).map((d) => {
    const row = byKey.get(d.key);
    const value = row?.value ?? d.values[locale] ?? d.values.fr;
    const status = (row?.status as ContentStatus) ?? "published";
    if (filters?.status && filters.status !== "all" && status !== filters.status) {
      return null;
    }
    const entry: ResolvedContent = {
      key: d.key,
      locale,
      value,
      category: d.category,
      description: row?.description || d.description,
      format: (row?.format as "plain" | "rich") || d.format || "plain",
      status,
      source: row ? "database" : "default",
      draftValue: row?.draftValue,
      id: row?.id,
      updatedAt: row?.updatedAt?.toISOString(),
      variables: d.variables ?? extractVariables(d.values.fr),
    };
    return entry;
  }).filter(Boolean) as ResolvedContent[];

  // Extra custom keys only in DB
  for (const row of rows) {
    if (CONTENT_DEFAULT_MAP[row.key]) continue;
    merged.push({
      key: row.key,
      locale,
      value: row.value,
      category: row.category,
      description: row.description,
      format: (row.format as "plain" | "rich") || "plain",
      status: row.status as ContentStatus,
      source: "database",
      draftValue: row.draftValue,
      id: row.id,
      updatedAt: row.updatedAt.toISOString(),
      variables: extractVariables(row.value),
    });
  }

  const q = filters?.q?.trim().toLowerCase();
  if (!q) return merged;
  return merged.filter(
    (item) =>
      item.key.toLowerCase().includes(q) ||
      item.value.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q),
  );
}

export type UpsertContentInput = {
  key: string;
  locale: Locale;
  value: string;
  category?: string;
  description?: string;
  format?: "plain" | "rich";
  status?: ContentStatus;
  saveAsDraft?: boolean;
  confirmMissingVariables?: boolean;
  updatedBy?: string | null;
};

export async function upsertContent(input: UpsertContentInput) {
  if (!isLocale(input.locale)) {
    return { ok: false as const, errors: ["Locale invalide."] };
  }
  if (!input.key.trim()) {
    return { ok: false as const, errors: ["La clé de contenu est requise."] };
  }

  const defaults = CONTENT_DEFAULT_MAP[input.key];
  const requiredVars = defaults?.variables ?? [];
  const missing = missingRequiredVariables(input.value, requiredVars);
  if (missing.length && !input.confirmMissingVariables) {
    return {
      ok: false as const,
      errors: [`Ce texte nécessite la variable {${missing.join("}, {")}}. Confirmez pour enregistrer sans elle.`],
      missingVariables: missing,
      requiresConfirmation: true,
    };
  }

  const format = input.format ?? defaults?.format ?? "plain";
  const sanitized =
    format === "rich" ? sanitizeRichText(input.value) : input.value;
  const status: ContentStatus = input.saveAsDraft ? "draft" : input.status ?? "published";
  const category = input.category ?? defaults?.category ?? "general";
  const description = input.description ?? defaults?.description ?? "";

  const existing = await prisma.contentTranslation.findUnique({
    where: { key_locale: { key: input.key, locale: input.locale } },
  });

  const previousValue = existing
    ? existing.status === "draft" && existing.draftValue
      ? existing.draftValue
      : existing.value
    : getDefaultValue(input.key, input.locale) ?? "";

  const row = await prisma.$transaction(async (tx) => {
    const data = existing
      ? await tx.contentTranslation.update({
          where: { id: existing.id },
          data: {
            category,
            description,
            format,
            status,
            isActive: true,
            updatedBy: input.updatedBy ?? null,
            ...(status === "draft"
              ? { draftValue: sanitized }
              : { value: sanitized, draftValue: null }),
          },
        })
      : await tx.contentTranslation.create({
          data: {
            key: input.key,
            locale: input.locale,
            category,
            description,
            format,
            status,
            value: status === "published" ? sanitized : getDefaultValue(input.key, input.locale) ?? sanitized,
            draftValue: status === "draft" ? sanitized : null,
            updatedBy: input.updatedBy ?? null,
          },
        });

    await tx.contentVersion.create({
      data: {
        contentId: data.id,
        oldValue: previousValue,
        newValue: sanitized,
        changedBy: input.updatedBy ?? null,
        note: status === "draft" ? "draft" : status === "published" ? "publish" : "update",
      },
    });

    return data;
  });

  invalidateContentCache(input.locale);
  return { ok: true as const, entry: row };
}

export async function publishDraft(contentId: string, adminUserId?: string | null) {
  const existing = await prisma.contentTranslation.findUnique({ where: { id: contentId } });
  if (!existing) return { ok: false as const, errors: ["Contenu introuvable."] };
  if (!existing.draftValue) return { ok: false as const, errors: ["Aucun brouillon à publier."] };

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.contentTranslation.update({
      where: { id: contentId },
      data: {
        value: existing.draftValue!,
        draftValue: null,
        status: "published",
        updatedBy: adminUserId ?? null,
      },
    });
    await tx.contentVersion.create({
      data: {
        contentId,
        oldValue: existing.value,
        newValue: existing.draftValue!,
        changedBy: adminUserId ?? null,
        note: "publish",
      },
    });
    return row;
  });

  invalidateContentCache(existing.locale as Locale);
  return { ok: true as const, entry: updated };
}

export async function getContentHistory(contentId: string, limit = 30) {
  return prisma.contentVersion.findMany({
    where: { contentId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function restoreContentVersion(
  versionId: string,
  adminUserId?: string | null,
) {
  const version = await prisma.contentVersion.findUnique({
    where: { id: versionId },
    include: { content: true },
  });
  if (!version) return { ok: false as const, errors: ["Version introuvable."] };

  const restoredValue = version.oldValue ?? version.newValue;
  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.contentTranslation.update({
      where: { id: version.contentId },
      data: {
        value: restoredValue,
        draftValue: null,
        status: "published",
        updatedBy: adminUserId ?? null,
      },
    });
    await tx.contentVersion.create({
      data: {
        contentId: version.contentId,
        oldValue: version.content.value,
        newValue: restoredValue,
        changedBy: adminUserId ?? null,
        note: "restore",
      },
    });
    return row;
  });

  invalidateContentCache(version.content.locale as Locale);
  return { ok: true as const, entry: updated };
}

/** Ensure every default key exists as a published row for all locales (idempotent). */
export async function seedContentDefaults() {
  for (const item of CONTENT_DEFAULTS) {
    for (const locale of ["fr", "en", "ar", "darija"] as Locale[]) {
      await prisma.contentTranslation.upsert({
        where: { key_locale: { key: item.key, locale } },
        create: {
          key: item.key,
          locale,
          value: item.values[locale] ?? item.values.fr,
          category: item.category,
          description: item.description,
          format: item.format ?? "plain",
          status: "published",
          isActive: true,
        },
        update: {},
      });
    }
  }
  invalidateContentCache();
}

/** Completeness per locale vs CONTENT_DEFAULTS (DB published or default counts as present). */
export async function getTranslationCompleteness() {
  const result = {} as Record<
    Locale,
    { total: number; complete: number; percent: number; missing: string[] }
  >;
  const total = CONTENT_DEFAULTS.length;

  for (const locale of ["fr", "en", "ar", "darija"] as Locale[]) {
    const rows = await prisma.contentTranslation.findMany({
      where: { locale, isActive: true, status: "published" },
      select: { key: true, value: true },
    });
    const byKey = new Map(rows.map((r) => [r.key, r.value]));
    const missing: string[] = [];
    let complete = 0;
    for (const item of CONTENT_DEFAULTS) {
      const db = byKey.get(item.key);
      const value = (db && db.trim()) || item.values[locale] || "";
      if (value.trim()) complete += 1;
      else missing.push(item.key);
    }
    result[locale] = {
      total,
      complete,
      percent: total === 0 ? 100 : Math.round((complete / total) * 100),
      missing,
    };
  }
  return result;
}

export function exportContentRows(
  entries: ResolvedContent[],
  format: "json" | "csv",
) {
  if (format === "json") {
    return JSON.stringify(
      entries.map((e) => ({
        key: e.key,
        locale: e.locale,
        value: e.value,
        category: e.category,
        description: e.description,
        status: e.status,
      })),
      null,
      2,
    );
  }

  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = ["key,locale,value,category,description,status"];
  for (const e of entries) {
    lines.push(
      [e.key, e.locale, e.value, e.category, e.description, e.status]
        .map((v) => escape(String(v)))
        .join(","),
    );
  }
  return lines.join("\n");
}

export async function importContentRows(
  rows: { key: string; locale: string; value: string; category?: string; description?: string }[],
  adminUserId?: string | null,
) {
  const errors: string[] = [];
  let imported = 0;
  for (const row of rows) {
    if (!row.key || !isLocale(row.locale) || typeof row.value !== "string") {
      errors.push(`Ligne invalide: ${row.key || "?"} / ${row.locale || "?"}`);
      continue;
    }
    const result = await upsertContent({
      key: row.key,
      locale: row.locale,
      value: row.value,
      category: row.category,
      description: row.description,
      status: "published",
      confirmMissingVariables: true,
      updatedBy: adminUserId,
    });
    if (!result.ok) errors.push(...result.errors);
    else imported += 1;
  }
  return { imported, errors };
}
