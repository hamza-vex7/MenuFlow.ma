export const ORDER_STATUS = {
  NEW: { label: "Nouveau", badge: "bg-red-50 text-[#E53935] dark:bg-red-950/40 dark:text-red-300" },
  PREPARING: { label: "En préparation", badge: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300" },
  READY: { label: "Prête", badge: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300" },
  COMPLETED: { label: "Terminée", badge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" },
  CANCELLED: { label: "Annulée", badge: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" },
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

export function relativeTime(date: string | Date) {
  const value = typeof date === "string" ? new Date(date) : date;
  const minutes = Math.round((Date.now() - value.getTime()) / 60000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.round(hours / 24);
  if (days === 1) return "hier";
  return `il y a ${days} j`;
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
