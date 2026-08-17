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
        <span className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
          <Calendar className="h-4 w-4 text-slate-400" />
          <span className="whitespace-nowrap">{showDates ? formatRangeLabel(value) : current.label}</span>
          <ChevronDown className="h-4 w-4 text-slate-400" />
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
              className={cn(value === range.value && "bg-slate-100 font-medium text-[#E53935] dark:bg-slate-800")}
            >
              {range.label}
            </DropdownItem>
          ))}
        </>
      )}
    </Dropdown>
  );
}
