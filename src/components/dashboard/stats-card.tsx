import { cn, formatNumber } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

const TONES = {
  red: "bg-primary/10 text-primary",
  green: "bg-success-bg text-success",
  amber: "bg-warning-bg text-warning",
  slate: "bg-surface text-secondary-text",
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
        "rounded-card border border-[var(--mf-card-border)] bg-card p-5 shadow-[var(--mf-card-shadow)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-muted">{title}</p>
        {Icon ? (
          <span className={cn("flex h-9 w-9 items-center justify-center rounded-full", TONES[tone])}>
            <Icon className="h-[18px] w-[18px]" />
          </span>
        ) : null}
      </div>

      <p className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-heading">
        {typeof value === "number" ? formatNumber(value) : value}
      </p>

      {typeof change === "number" || changeLabel ? (
        <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
          {typeof change === "number" ? (
            <span className={cn("font-semibold", positive ? "text-success" : "text-danger")}>
              {positive ? "+" : ""}
              {change}
              {changeSuffix}
            </span>
          ) : null}
          {changeLabel ? <span className="text-muted">{changeLabel}</span> : null}
        </p>
      ) : null}
    </div>
  );
}
