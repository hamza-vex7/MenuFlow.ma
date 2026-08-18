import { NextRequest } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { isLocale, resolveLocale } from "@/lib/i18n-locales";
import {
  adminContentPermissions,
  exportContentRows,
  getContentHistory,
  importContentRows,
  listContentEntries,
  publishDraft,
  restoreContentVersion,
  upsertContent,
} from "@/services/content";

async function requireContentAdmin(permission: string) {
  const user = await requireUser();
  const perms = adminContentPermissions(user.role);
  if (!perms.includes(permission as (typeof perms)[number])) {
    throw new Error("FORBIDDEN");
  }
  return user;
}

export async function GET(req: NextRequest) {
  try {
    await requireContentAdmin("content.view");
    const locale = resolveLocale(req.nextUrl.searchParams.get("locale"));
    const category = req.nextUrl.searchParams.get("category") ?? "all";
    const status = req.nextUrl.searchParams.get("status") ?? "all";
    const q = req.nextUrl.searchParams.get("q") ?? "";
    const format = req.nextUrl.searchParams.get("format");
    const contentId = req.nextUrl.searchParams.get("contentId");

    if (contentId) {
      const history = await getContentHistory(contentId);
      return jsonOk({ history });
    }

    if (req.nextUrl.searchParams.get("view") === "completeness") {
      const { getTranslationCompleteness } = await import("@/services/content");
      return jsonOk({ completeness: await getTranslationCompleteness() });
    }

    const entries = await listContentEntries({ locale, category, status, q });

    if (format === "json" || format === "csv") {
      await requireContentAdmin("content.export");
      const body = exportContentRows(entries, format);
      return new Response(body, {
        headers: {
          "Content-Type": format === "json" ? "application/json" : "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="menuflow-content-${locale}.${format}"`,
        },
      });
    }

    return jsonOk({
      entries,
      permissions: adminContentPermissions("ADMIN"),
    });
  } catch (e) {
    return handleApiError(e);
  }
}

const upsertSchema = z.object({
  key: z.string().min(1),
  locale: z.string(),
  value: z.string(),
  category: z.string().optional(),
  description: z.string().optional(),
  format: z.enum(["plain", "rich"]).optional(),
  status: z.enum(["draft", "published"]).optional(),
  saveAsDraft: z.boolean().optional(),
  confirmMissingVariables: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireContentAdmin("content.edit");
    const body = await req.json();

    if (body?.action === "publish") {
      await requireContentAdmin("content.publish");
      const id = z.string().min(1).parse(body.id);
      const result = await publishDraft(id, admin.id);
      if (!result.ok) return jsonError(result.errors[0] ?? "Publication impossible.", 400);
      return jsonOk({ entry: result.entry, notice: "Brouillon publié." });
    }

    if (body?.action === "restore") {
      await requireContentAdmin("content.restore");
      const versionId = z.string().min(1).parse(body.versionId);
      const result = await restoreContentVersion(versionId, admin.id);
      if (!result.ok) return jsonError(result.errors[0] ?? "Restauration impossible.", 400);
      return jsonOk({ entry: result.entry, notice: "Version restaurée." });
    }

    if (body?.action === "import") {
      await requireContentAdmin("content.edit");
      const rows = z
        .array(
          z.object({
            key: z.string(),
            locale: z.string(),
            value: z.string(),
            category: z.string().optional(),
            description: z.string().optional(),
          }),
        )
        .parse(body.rows);
      const result = await importContentRows(rows, admin.id);
      return jsonOk(result);
    }

    if (body?.action === "bulk") {
      const items = z.array(upsertSchema).parse(body.items);
      const errors: string[] = [];
      let saved = 0;
      for (const item of items) {
        if (!isLocale(item.locale)) {
          errors.push(`Locale invalide pour ${item.key}`);
          continue;
        }
        const result = await upsertContent({
          ...item,
          locale: item.locale,
          updatedBy: admin.id,
        });
        if (!result.ok) errors.push(`${item.key}: ${result.errors[0]}`);
        else saved += 1;
      }
      return jsonOk({ saved, errors });
    }

    const parsed = upsertSchema.safeParse(body);
    if (!parsed.success) return jsonError("Données invalides.", 400);
    if (!isLocale(parsed.data.locale)) return jsonError("Locale invalide.", 400);

    const result = await upsertContent({
      ...parsed.data,
      locale: parsed.data.locale,
      updatedBy: admin.id,
    });

    if (!result.ok) {
      return jsonError(result.errors[0] ?? "Enregistrement impossible.", 400, "VALIDATION");
    }

    return jsonOk({
      entry: result.entry,
      notice: parsed.data.saveAsDraft ? "Brouillon enregistré." : "Contenu publié.",
    });
  } catch (e) {
    return handleApiError(e);
  }
}
