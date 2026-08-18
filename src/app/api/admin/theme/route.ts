import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/auth/admin";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import {
  activateTheme,
  createTheme,
  deleteTheme,
  discardThemeDraft,
  duplicateTheme,
  exportTheme,
  importTheme,
  listThemeVersions,
  listThemes,
  renameTheme,
  resetThemeToDefaults,
  restoreThemeVersion,
  saveThemeTokens,
  snapshotTheme,
} from "@/services/theme";
import { THEME_PRESETS, auditContrast, sanitizeTokens } from "@/content/theme-defaults";

const tokenMap = z.record(z.string(), z.string());

export async function GET(req: NextRequest) {
  try {
    await requireSuperAdmin();
    const view = req.nextUrl.searchParams.get("view");
    const themeId = req.nextUrl.searchParams.get("themeId");

    if (view === "versions") {
      if (!themeId) return jsonError("themeId requis.");
      return jsonOk({ versions: await listThemeVersions(themeId) });
    }

    if (view === "export") {
      if (!themeId) return jsonError("themeId requis.");
      const payload = await exportTheme(themeId);
      if (!payload) return jsonError("Thème introuvable.", 404);
      return jsonOk(payload);
    }

    const themes = await listThemes();
    return jsonOk({
      themes,
      presets: THEME_PRESETS.map((p) => ({
        slug: p.slug,
        name: p.name,
        description: p.description,
        light: p.light,
      })),
    });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireSuperAdmin();
    const body = await req.json();
    const action = String(body?.action ?? "");

    if (action === "create") {
      const input = z
        .object({
          name: z.string(),
          description: z.string().optional(),
          fromPreset: z.string().optional(),
          light: tokenMap.optional(),
          dark: tokenMap.optional(),
        })
        .parse(body);
      const result = await createTheme(input, admin.id);
      if (!result.ok) return jsonError(result.errors.join(" "), 400);
      return jsonOk({ theme: { id: result.theme.id, slug: result.theme.slug } });
    }

    if (action === "import") {
      const result = await importTheme(body?.payload, admin.id);
      if (!result.ok) return jsonError(result.errors.join(" "), 400);
      return jsonOk({ theme: { id: result.theme.id, slug: result.theme.slug } });
    }

    if (action === "duplicate") {
      const { themeId } = z.object({ themeId: z.string() }).parse(body);
      const result = await duplicateTheme(themeId, admin.id);
      if (!result.ok) return jsonError(result.errors.join(" "), 400);
      return jsonOk({ theme: { id: result.theme.id } });
    }

    if (action === "snapshot") {
      const { themeId, label, note } = z
        .object({ themeId: z.string(), label: z.string().optional(), note: z.string().optional() })
        .parse(body);
      const result = await snapshotTheme(themeId, label ?? "", note, admin.id);
      if (!result.ok) return jsonError(result.errors.join(" "), 400);
      return jsonOk({ version: { id: result.version.id, label: result.version.label } });
    }

    if (action === "audit_contrast") {
      const { tokens, mode } = z
        .object({ tokens: tokenMap, mode: z.enum(["light", "dark"]) })
        .parse(body);
      const sanitized = sanitizeTokens(tokens, mode);
      return jsonOk({ issues: auditContrast(sanitized.tokens), errors: sanitized.errors });
    }

    return jsonError("Action inconnue.", 400);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireSuperAdmin();
    const body = await req.json();
    const action = String(body?.action ?? "");

    if (action === "save") {
      const input = z
        .object({
          themeId: z.string(),
          light: tokenMap.optional(),
          dark: tokenMap.optional(),
          publish: z.boolean().optional(),
          name: z.string().optional(),
          description: z.string().optional(),
        })
        .parse(body);
      const result = await saveThemeTokens(input.themeId, input, admin.id);
      if (!result.ok) return jsonError(result.errors.join(" "), 400);
      return jsonOk({ ok: true });
    }

    if (action === "discard_draft") {
      const { themeId } = z.object({ themeId: z.string() }).parse(body);
      const result = await discardThemeDraft(themeId, admin.id);
      if (!result.ok) return jsonError(result.errors.join(" "), 400);
      return jsonOk({ ok: true });
    }

    if (action === "activate") {
      const { themeId } = z.object({ themeId: z.string() }).parse(body);
      const result = await activateTheme(themeId, admin.id);
      if (!result.ok) return jsonError(result.errors.join(" "), 400);
      return jsonOk({ ok: true });
    }

    if (action === "rename") {
      const { themeId, name, description } = z
        .object({ themeId: z.string(), name: z.string(), description: z.string().optional() })
        .parse(body);
      const result = await renameTheme(themeId, name, description, admin.id);
      if (!result.ok) return jsonError(result.errors.join(" "), 400);
      return jsonOk({ ok: true });
    }

    if (action === "reset") {
      const { themeId } = z.object({ themeId: z.string() }).parse(body);
      const result = await resetThemeToDefaults(themeId, admin.id);
      if (!result.ok) return jsonError(result.errors.join(" "), 400);
      return jsonOk({ ok: true });
    }

    if (action === "restore_version") {
      const { versionId } = z.object({ versionId: z.string() }).parse(body);
      const result = await restoreThemeVersion(versionId, admin.id);
      if (!result.ok) return jsonError(result.errors.join(" "), 400);
      return jsonOk({ ok: true });
    }

    return jsonError("Action inconnue.", 400);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireSuperAdmin();
    const themeId = req.nextUrl.searchParams.get("themeId");
    if (!themeId) return jsonError("themeId requis.");
    const result = await deleteTheme(themeId, admin.id);
    if (!result.ok) return jsonError(result.errors.join(" "), 400);
    return jsonOk({ ok: true });
  } catch (e) {
    return handleApiError(e);
  }
}
