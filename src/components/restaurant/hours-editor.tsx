"use client";

import { DAYS, type DayHours, type DayKey, type OpeningHours } from "@/lib/hours";

export function HoursEditor({
  value,
  onChange,
}: {
  value: OpeningHours;
  onChange: (value: OpeningHours) => void;
}) {
  function update(day: DayKey, patch: Partial<DayHours>) {
    onChange({ ...value, [day]: { ...value[day], ...patch } });
  }

  return (
    <div className="divide-y divide-divider">
      {DAYS.map(({ key, label }) => {
        const hours = value[key] ?? { open: false, from: "09:00", to: "22:00" };
        return (
          <div key={key} className="flex flex-wrap items-center gap-3 py-3">
            <span className="w-24 text-sm font-medium text-secondary-text">{label}</span>

            <label className="flex cursor-pointer items-center gap-2">
              <span className="relative inline-flex">
                <input
                  type="checkbox"
                  checked={hours.open}
                  onChange={(e) => update(key, { open: e.target.checked })}
                  className="peer sr-only"
                  aria-label={`${label} ouvert`}
                />
                <span className="h-5 w-9 rounded-full bg-slate-300 transition-colors peer-checked:bg-primary" />
                <span className="pointer-events-none absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-card shadow transition-transform peer-checked:translate-x-4" />
              </span>
              <span className="w-14 text-xs text-muted">
                {hours.open ? "Ouvert" : "Fermé"}
              </span>
            </label>

            <div className="flex items-center gap-2">
              <input
                type="time"
                value={hours.from}
                disabled={!hours.open}
                onChange={(e) => update(key, { from: e.target.value })}
                aria-label={`${label} heure d'ouverture`}
                className="h-10 rounded-token border border-line bg-card px-2.5 text-sm text-heading disabled:opacity-50"
              />
              <span className="text-muted">—</span>
              <input
                type="time"
                value={hours.to}
                disabled={!hours.open}
                onChange={(e) => update(key, { to: e.target.value })}
                aria-label={`${label} heure de fermeture`}
                className="h-10 rounded-token border border-line bg-card px-2.5 text-sm text-heading disabled:opacity-50"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
