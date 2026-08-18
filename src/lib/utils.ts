import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { defaultLocale, localeIntl, type Locale } from "@/lib/i18n-locales";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function resolveIntlTag(locale: Locale | string = defaultLocale) {
  if (locale === "fr" || locale === "en" || locale === "ar" || locale === "darija") {
    return localeIntl(locale);
  }
  if (typeof locale === "string" && locale.includes("-")) return locale;
  return localeIntl(defaultLocale);
}

/**
 * Locale-aware number formatting that never throws: unusable amounts render as
 * 0 and an unsupported BCP 47 tag degrades to the default locale rather than
 * raising a RangeError in the middle of a page render.
 */
function localizeNumber(value: unknown, locale: Locale | string, options?: Intl.NumberFormatOptions) {
  const amount = typeof value === "number" && Number.isFinite(value) ? value : Number(value);
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  try {
    return safeAmount.toLocaleString(resolveIntlTag(locale), options);
  } catch {
    return safeAmount.toLocaleString(localeIntl(defaultLocale), options);
  }
}

/** Format amounts in MAD/DH (or restaurant currency symbol) using the active locale. */
export function formatCurrency(
  amount: number | null | undefined,
  currency: string | null | undefined = "DH",
  locale: Locale | string = defaultLocale,
) {
  const symbol = (currency || "DH").trim() || "DH";
  return `${localizeNumber(amount, locale, { maximumFractionDigits: 2 })} ${symbol}`;
}

export function formatNumber(n: number | null | undefined, locale: Locale | string = defaultLocale) {
  return localizeNumber(n, locale);
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

export function percentChange(current: number, previous: number) {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

export function absoluteUrl(path: string) {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return `${base.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}
