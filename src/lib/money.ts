/** Supported ISO-like currency codes for MenuFlow subscriptions. */
export const SUPPORTED_CURRENCIES = ["MAD", "EUR", "USD"] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export const SUPPORTED_BILLING_INTERVALS = ["month", "year"] as const;
export type BillingInterval = (typeof SUPPORTED_BILLING_INTERVALS)[number];

/** Display symbol for major units (MAD → DH for Moroccan restaurants). */
const CURRENCY_DISPLAY: Record<string, string> = {
  MAD: "DH",
  EUR: "€",
  USD: "$",
};

const INTERVAL_LABEL_FR: Record<string, string> = {
  month: "mois",
  year: "an",
};

export function isSupportedCurrency(value: string): value is SupportedCurrency {
  return (SUPPORTED_CURRENCIES as readonly string[]).includes(value.toUpperCase());
}

export function isSupportedBillingInterval(value: string): value is BillingInterval {
  return (SUPPORTED_BILLING_INTERVALS as readonly string[]).includes(value);
}

/** Convert major units (e.g. 99 DH) to minor units (centimes). */
export function majorToMinor(major: number): number {
  return Math.round(major * 100);
}

/** Convert minor units (centimes) to major units. */
export function minorToMajor(minor: number): number {
  return minor / 100;
}

export function currencyDisplay(currency = "MAD") {
  return CURRENCY_DISPLAY[currency.toUpperCase()] ?? currency.toUpperCase();
}

export function billingIntervalLabel(interval = "month") {
  return INTERVAL_LABEL_FR[interval] ?? interval;
}

/**
 * Central money formatter for subscription pricing.
 * Prefer this over scattering "DH" / "MAD" strings across the UI.
 */
export function formatPrice(
  amountMajor: number,
  currency = "MAD",
  options?: { interval?: string | null; freeLabel?: string; locale?: string },
) {
  if (amountMajor === 0 && options?.freeLabel) return options.freeLabel;

  const symbol = currencyDisplay(currency);
  const intl = options?.locale || "fr-MA";
  const amount = amountMajor.toLocaleString(intl, {
    minimumFractionDigits: Number.isInteger(amountMajor) ? 0 : 2,
    maximumFractionDigits: 2,
  });

  if (options?.interval) {
    return `${amount} ${symbol}/${billingIntervalLabel(options.interval)}`;
  }
  return `${amount} ${symbol}`;
}

export function formatPriceFromMinor(
  priceMinor: number,
  currency = "MAD",
  options?: { interval?: string | null; freeLabel?: string },
) {
  return formatPrice(minorToMajor(priceMinor), currency, options);
}
