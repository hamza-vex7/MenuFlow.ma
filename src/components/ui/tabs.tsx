"use client";

import { cn } from "@/lib/utils";

export type TabItem = { value: string; label: string; count?: number };

export function Tabs({
  tabs,
  value,
  onChange,
  variant = "underline",
  className,
}: {
  tabs: TabItem[];
  value: string;
  onChange: (value: string) => void;
  variant?: "underline" | "pill";
  className?: string;
}) {
  if (variant === "pill") {
    return (
      <div
        role="tablist"
        className={cn("flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80", className)}
      >
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={value === tab.value}
            onClick={() => onChange(tab.value)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              value === tab.value
                ? "bg-white text-[#E53935] shadow-sm dark:bg-slate-900"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white",
            )}
          >
            {tab.label}
            {tab.count ? <Count active={value === tab.value} value={tab.count} /> : null}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={cn("flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800", className)}
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            "-mb-px flex shrink-0 items-center whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
            value === tab.value
              ? "border-[#E53935] text-[#E53935]"
              : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white",
          )}
        >
          {tab.label}
          {tab.count ? <Count active={value === tab.value} value={tab.count} /> : null}
        </button>
      ))}
    </div>
  );
}

function Count({ value, active }: { value: number; active: boolean }) {
  return (
    <span
      className={cn(
        "ml-1.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold",
        active ? "bg-[#E53935] text-white" : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-200",
      )}
    >
      {value}
    </span>
  );
}
