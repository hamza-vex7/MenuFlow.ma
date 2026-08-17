import { getDefaultValue } from "@/content/defaults";
import { interpolate } from "@/lib/content-utils";
import type { Locale } from "@/lib/i18n-locales";
import { defaultLocale } from "@/lib/i18n-locales";

/**
 * Client-safe sync resolver (defaults + provided dictionary).
 * Kept separate from the Prisma-backed service so client bundles stay clean.
 */
export function tSync(
  dictionary: Record<string, string>,
  key: string,
  locale: Locale = defaultLocale,
  vars?: Record<string, string | number | null | undefined>,
) {
  const raw =
    dictionary[key] ??
    getDefaultValue(key, locale) ??
    getDefaultValue(key, "fr") ??
    key;
  return interpolate(raw, vars);
}
