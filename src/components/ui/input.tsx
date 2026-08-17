import * as React from "react";
import { cn } from "@/lib/utils";

const controlClasses =
  "flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:border-[#E53935]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935]/30 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-800";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  /** Applies to the wrapper so the field can participate in grid layouts. */
  className?: string;
  inputClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, inputClassName, label, error, hint, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || props.name || generatedId;

    return (
      <div className={cn("space-y-1.5", className)}>
        {label ? (
          <label htmlFor={inputId} className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {label}
          </label>
        ) : null}
        <input
          id={inputId}
          ref={ref}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${inputId}-help` : undefined}
          className={cn(controlClasses, error && "border-red-500 focus-visible:ring-red-500/30", inputClassName)}
          {...props}
        />
        {error || hint ? (
          <p id={`${inputId}-help`} className={cn("text-xs", error ? "text-red-600" : "text-slate-400")}>
            {error || hint}
          </p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = "Input";

export { controlClasses };
