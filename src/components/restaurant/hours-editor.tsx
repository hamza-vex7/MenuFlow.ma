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
    <div className="divide-y divide-slate-100 dark:divide-slate-800">
      {DAYS.map(({ key, label }) => {
        const hours = value[key] ?? { open: false, from: "09:00", to: "22:00" };
        return (
          <div key={key} className="flex flex-wrap items-center gap-3 py-3">
            <span className="w-24 text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>

            <label className="flex cursor-pointer items-center gap-2">
              <span className="relative inline-flex">
                <input
                  type="checkbox"
                  checked={hours.open}
                  onChange={(e) => update(key, { open: e.target.checked })}
                  className="peer sr-only"
                  aria-label={`${label} ouvert`}
                />
                <span className="h-5 w-9 rounded-full bg-slate-300 transition-colors peer-checked:bg-[#E53935] dark:bg-slate-600" />
                <span className="pointer-events-none absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
              </span>
              <span className="w-14 text-xs text-slate-500 dark:text-slate-400">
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
                className="h-10 rounded-xl border border-slate-200 bg-white px-2.5 text-sm text-slate-900 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              />
              <span className="text-slate-400">—</span>
              <input
                type="time"
                value={hours.to}
                disabled={!hours.open}
                onChange={(e) => update(key, { to: e.target.value })}
                aria-label={`${label} heure de fermeture`}
                className="h-10 rounded-xl border border-slate-200 bg-white px-2.5 text-sm text-slate-900 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
