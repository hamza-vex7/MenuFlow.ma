"use client";

import { Calendar, ChevronDown } from "lucide-react";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { RANGES, formatRangeLabel } from "@/lib/ranges";
import { cn } from "@/lib/utils";

export function RangePicker({
  value,
  onChange,
  showDates = true,
}: {
  value: string;
  onChange: (value: string) => void;
  showDates?: boolean;
}) {
  const current = RANGES.find((r) => r.value === value) ?? RANGES[2];

  return (
    <Dropdown
      trigger={
        <span className="flex h-10 items-center gap-2 rounded-token border border-line bg-card px-3 text-sm font-medium text-secondary-text hover:bg-card-hover">
          <Calendar className="h-4 w-4 text-muted" />
          <span className="whitespace-nowrap">{showDates ? formatRangeLabel(value) : current.label}</span>
          <ChevronDown className="h-4 w-4 text-muted" />
        </span>
      }
    >
      {(close) => (
        <>
          {RANGES.map((range) => (
            <DropdownItem
              key={range.value}
              onClick={() => {
                onChange(range.value);
                close();
              }}
              className={cn(value === range.value && "bg-surface font-medium text-primary")}
            >
              {range.label}
            </DropdownItem>
          ))}
        </>
      )}
    </Dropdown>
  );
}
