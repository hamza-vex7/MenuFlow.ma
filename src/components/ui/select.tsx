import * as React from "react";
import { cn } from "@/lib/utils";
import { controlClasses } from "./input";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: { value: string; label: string }[];
  /** Applies to the wrapper so the field can participate in grid layouts. */
  className?: string;
  selectClassName?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, selectClassName, label, error, hint, id, options, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || props.name || generatedId;

    return (
      <div className={cn("space-y-1.5", className)}>
        {label ? (
          <label htmlFor={inputId} className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {label}
          </label>
        ) : null}
        <select
          id={inputId}
          ref={ref}
          aria-invalid={error ? true : undefined}
          className={cn(controlClasses, "cursor-pointer pr-8", error && "border-red-500", selectClassName)}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error || hint ? (
          <p className={cn("text-xs", error ? "text-red-600" : "text-slate-400")}>{error || hint}</p>
        ) : null}
      </div>
    );
  },
);
Select.displayName = "Select";
