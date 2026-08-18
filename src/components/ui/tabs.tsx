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
        className={cn("flex flex-wrap gap-1 rounded-token bg-surface p-1", className)}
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
                ? "bg-card text-primary shadow-sm"
                : "text-secondary-text hover:text-heading",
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
      className={cn("flex gap-1 overflow-x-auto border-b border-line", className)}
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
              ? "border-primary text-primary"
              : "border-transparent text-muted hover:text-heading",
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
        active ? "bg-primary text-primary-fg" : "bg-surface-hover text-secondary-text",
      )}
    >
      {value}
    </span>
  );
}
