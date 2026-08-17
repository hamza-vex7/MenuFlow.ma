export type { Locale } from "@/lib/i18n-locales";
export {
  defaultLocale,
  LOCALES,
  LOCALE_LABELS,
  isLocale,
  resolveLocale,
} from "@/lib/i18n-locales";

import { CONTENT_DEFAULTS } from "@/content/defaults";
import type { Locale } from "@/lib/i18n-locales";
import { defaultLocale } from "@/lib/i18n-locales";
import { getDefaultValue } from "@/content/defaults";
import { interpolate } from "@/lib/content-utils";

/** Legacy flat message map kept for backward compatibility with old MessageKey usage. */
const messages = {
  fr: Object.fromEntries(CONTENT_DEFAULTS.map((d) => [d.key, d.values.fr])),
  en: Object.fromEntries(CONTENT_DEFAULTS.map((d) => [d.key, d.values.en])),
  ar: Object.fromEntries(CONTENT_DEFAULTS.map((d) => [d.key, d.values.ar])),
} as Record<Locale, Record<string, string>>;

export type MessageKey = string;

/** Synchronous fallback (defaults only). Prefer useT() / await t() for DB overrides. */
export function t(key: MessageKey, locale: Locale = defaultLocale, vars?: Record<string, string | number>) {
  const raw = getDefaultValue(key, locale) ?? messages[locale]?.[key] ?? messages.fr[key] ?? key;
  return interpolate(raw, vars);
}

export { messages };
