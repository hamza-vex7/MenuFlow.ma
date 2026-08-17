import { cn, formatNumber } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

const TONES = {
  red: "bg-red-50 text-[#E53935] dark:bg-red-950/40",
  green: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-950/40",
  slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
} as const;

export function StatsCard({
  title,
  value,
  change,
  changeLabel,
  changeSuffix = "%",
  icon: Icon,
  tone = "red",
  className,
}: {
  title: string;
  value: number | string;
  change?: number;
  changeLabel?: string;
  changeSuffix?: string;
  icon?: LucideIcon;
  tone?: keyof typeof TONES;
  className?: string;
}) {
  const positive = (change ?? 0) >= 0;

  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400">{title}</p>
        {Icon ? (
          <span className={cn("flex h-9 w-9 items-center justify-center rounded-full", TONES[tone])}>
            <Icon className="h-[18px] w-[18px]" />
          </span>
        ) : null}
      </div>

      <p className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
        {typeof value === "number" ? formatNumber(value) : value}
      </p>

      {typeof change === "number" || changeLabel ? (
        <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
          {typeof change === "number" ? (
            <span className={cn("font-semibold", positive ? "text-emerald-600" : "text-[#E53935]")}>
              {positive ? "+" : ""}
              {change}
              {changeSuffix}
            </span>
          ) : null}
          {changeLabel ? <span className="text-slate-400">{changeLabel}</span> : null}
        </p>
      ) : null}
    </div>
  );
}
