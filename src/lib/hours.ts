import { DEFAULT_OPENING_HOURS, parseOpeningHours } from "@/lib/constants";

export const DAYS = [
  { key: "monday", label: "Lundi" },
  { key: "tuesday", label: "Mardi" },
  { key: "wednesday", label: "Mercredi" },
  { key: "thursday", label: "Jeudi" },
  { key: "friday", label: "Vendredi" },
  { key: "saturday", label: "Samedi" },
  { key: "sunday", label: "Dimanche" },
] as const;

export type DayKey = (typeof DAYS)[number]["key"];
export type DayHours = { open: boolean; from: string; to: string };
export type OpeningHours = Record<DayKey, DayHours>;

const ORDER: DayKey[] = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function normalizeOpeningHours(raw: string | null | undefined): OpeningHours {
  if (!raw) return { ...DEFAULT_OPENING_HOURS } as OpeningHours;
  return parseOpeningHours(raw) as OpeningHours;
}

/**
 * Closing times before opening times are treated as past-midnight service,
 * so a 18:00–02:00 restaurant still reads as open at 01:00.
 */
export function getOpenStatus(raw: string | null | undefined, now = new Date()) {
  const hours = normalizeOpeningHours(raw);
  const todayKey = ORDER[now.getDay()];
  const today = hours[todayKey];
  const minutesNow = now.getHours() * 60 + now.getMinutes();

  if (!today?.open) {
    return { isOpen: false, today, label: "Fermé", schedule: null };
  }

  const from = toMinutes(today.from);
  const to = toMinutes(today.to);
  const isOpen = to > from ? minutesNow >= from && minutesNow < to : minutesNow >= from || minutesNow < to;

  return {
    isOpen,
    today,
    label: isOpen ? "Ouvert" : "Fermé",
    schedule: `${today.from} - ${today.to}`,
  };
}
