export const ORDER_STATUS = {
  NEW: { label: "Nouveau", badge: "bg-warning-bg text-[var(--mf-status-pending)]" },
  PREPARING: { label: "En préparation", badge: "bg-info-bg text-[var(--mf-status-processing)]" },
  READY: { label: "Prête", badge: "bg-info-bg text-info" },
  COMPLETED: { label: "Terminée", badge: "bg-success-bg text-[var(--mf-status-completed)]" },
  CANCELLED: { label: "Annulée", badge: "bg-danger-bg text-[var(--mf-status-cancelled)]" },
} as const;

export type OrderStatusKey = keyof typeof ORDER_STATUS;

export function orderStatus(status: string) {
  return ORDER_STATUS[status as OrderStatusKey] ?? ORDER_STATUS.NEW;
}

export const ORDER_TABS = [
  { value: "ALL", label: "Toutes" },
  { value: "NEW", label: "Nouvelles" },
  { value: "PREPARING", label: "En préparation" },
  { value: "COMPLETED", label: "Terminées" },
  { value: "CANCELLED", label: "Annulées" },
];

export function relativeTime(
  date: string | Date,
  t?: (key: string, vars?: Record<string, string | number>) => string,
) {
  const value = typeof date === "string" ? new Date(date) : date;
  const minutes = Math.round((Date.now() - value.getTime()) / 60000);
  const translate =
    t ??
    ((key: string, vars?: Record<string, string | number>) => {
      const fr: Record<string, string> = {
        "time.justNow": "à l'instant",
        "time.minutesAgo": `il y a ${vars?.count ?? 0} min`,
        "time.hoursAgo": `il y a ${vars?.count ?? 0} h`,
        "time.yesterday": "hier",
        "time.daysAgo": `il y a ${vars?.count ?? 0} j`,
      };
      return fr[key] ?? key;
    });

  if (minutes < 1) return translate("time.justNow");
  if (minutes < 60) return translate("time.minutesAgo", { count: minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return translate("time.hoursAgo", { count: hours });
  const days = Math.round(hours / 24);
  if (days === 1) return translate("time.yesterday");
  return translate("time.daysAgo", { count: days });
}

export function summarizeItems(items: { quantity: number; productName: string }[]) {
  return items.map((item) => `${item.quantity}x ${item.productName}`).join(", ");
}

export type OrderItemExtra = { name: string; price: number };

export function parseExtras(raw: string | null | undefined): OrderItemExtra[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is OrderItemExtra => typeof entry === "object" && entry !== null && "name" in entry)
      .map((entry) => ({ name: String(entry.name), price: Number(entry.price) || 0 }));
  } catch {
    return [];
  }
}
