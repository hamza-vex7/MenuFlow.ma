export type { Locale } from "@/lib/i18n-locales";
export {
  defaultLocale,
  fallbackLocale,
  LOCALES,
  LOCALE_LABELS,
  LOCALE_META,
  LOCALE_COOKIE,
  isLocale,
  resolveLocale,
  localeDirection,
  isRtlLocale,
  localeHtmlLang,
  localeIntl,
} from "@/lib/i18n-locales";

import { CONTENT_DEFAULTS } from "@/content/defaults";
import type { Locale } from "@/lib/i18n-locales";
import { defaultLocale, LOCALES } from "@/lib/i18n-locales";
import { getDefaultValue } from "@/content/defaults";
import { interpolate } from "@/lib/content-utils";

/** Legacy flat message map kept for backward compatibility with old MessageKey usage. */
const messages = Object.fromEntries(
  LOCALES.map((locale) => [
    locale,
    Object.fromEntries(CONTENT_DEFAULTS.map((d) => [d.key, d.values[locale] ?? d.values.fr])),
  ]),
) as Record<Locale, Record<string, string>>;

export type MessageKey = string;

/** Synchronous fallback (defaults only). Prefer useT() / await t() for DB overrides. */
export function t(key: MessageKey, locale: Locale = defaultLocale, vars?: Record<string, string | number>) {
  const raw =
    getDefaultValue(key, locale) ??
    messages[locale]?.[key] ??
    messages.fr[key] ??
    key;
  return interpolate(raw, vars);
}

export { messages };
