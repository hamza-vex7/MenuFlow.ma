import { NextRequest } from "next/server";
import { handleApiError, jsonOk } from "@/lib/api";
import { resolveLocale } from "@/lib/i18n-locales";
import { getContentDictionary } from "@/services/content";

/** Public dictionary for the active locale (used by ContentProvider). */
export async function GET(req: NextRequest) {
  try {
    const locale = resolveLocale(req.nextUrl.searchParams.get("locale"));
    const dictionary = await getContentDictionary(locale);
    return jsonOk({ locale, dictionary });
  } catch (e) {
    return handleApiError(e);
  }
}
