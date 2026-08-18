export type Locale = "fr" | "en" | "ar" | "darija";

export const LOCALES: Locale[] = ["fr", "en", "ar", "darija"];
export const defaultLocale: Locale = "fr";
export const fallbackLocale: Locale = "fr";

export type LocaleMeta = {
  code: Locale;
  /** Display name in its own language. */
  nativeName: string;
  /** Display name for admins (French UI). */
  displayName: string;
  direction: "ltr" | "rtl";
  /** BCP 47 tag used for date/number formatting. */
  intl: string;
  /** HTML lang attribute. */
  htmlLang: string;
};

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  fr: {
    code: "fr",
    nativeName: "Français",
    displayName: "Français",
    direction: "ltr",
    intl: "fr-MA",
    htmlLang: "fr",
  },
  en: {
    code: "en",
    nativeName: "English",
    displayName: "English",
    direction: "ltr",
    intl: "en-MA",
    htmlLang: "en",
  },
  ar: {
    code: "ar",
    nativeName: "العربية",
    displayName: "Arabe",
    direction: "rtl",
    intl: "ar-MA",
    htmlLang: "ar",
  },
  darija: {
    code: "darija",
    nativeName: "الدارجة المغربية",
    displayName: "Darija",
    direction: "rtl",
    intl: "ar-MA",
    htmlLang: "ar",
  },
};

/** @deprecated Prefer LOCALE_META[code].nativeName */
export const LOCALE_LABELS: Record<Locale, string> = {
  fr: LOCALE_META.fr.nativeName,
  en: LOCALE_META.en.nativeName,
  ar: LOCALE_META.ar.nativeName,
  darija: LOCALE_META.darija.nativeName,
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as string[]).includes(value);
}

export function resolveLocale(value?: string | null): Locale {
  if (value && isLocale(value)) return value;
  return defaultLocale;
}

export function localeDirection(locale: Locale): "ltr" | "rtl" {
  return LOCALE_META[locale].direction;
}

export function isRtlLocale(locale: Locale): boolean {
  return localeDirection(locale) === "rtl";
}

export function localeHtmlLang(locale: Locale): string {
  return LOCALE_META[locale].htmlLang;
}

export function localeIntl(locale: Locale): string {
  return LOCALE_META[locale].intl;
}

export const LOCALE_COOKIE = "menuflow_locale";
