export const RANGES = [
  { value: "today", label: "Aujourd'hui", days: 1 },
  { value: "7d", label: "7 derniers jours", days: 7 },
  { value: "30d", label: "30 derniers jours", days: 30 },
  { value: "90d", label: "90 derniers jours", days: 90 },
] as const;

export type RangeValue = (typeof RANGES)[number]["value"];

export const RANGE_OPTIONS = RANGES.map(({ value, label }) => ({ value, label }));

export function rangeDays(range: string) {
  return RANGES.find((r) => r.value === range)?.days ?? 30;
}

export function rangeComparisonLabel(range: string) {
  switch (range) {
    case "today":
      return "vs hier";
    case "7d":
      return "vs semaine dernière";
    case "90d":
      return "vs trimestre précédent";
    default:
      return "vs mois dernier";
  }
}

const dayMonth = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });
const dayMonthYear = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });

export function formatRangeLabel(range: string) {
  const end = new Date();
  const start = new Date(end);
  const days = rangeDays(range);
  if (days === 1) {
    start.setHours(0, 0, 0, 0);
    return dayMonthYear.format(start);
  }
  start.setDate(start.getDate() - (days - 1));
  return `${dayMonth.format(start)} - ${dayMonthYear.format(end)}`;
}

export function formatChartDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return dayMonth.format(date);
}
