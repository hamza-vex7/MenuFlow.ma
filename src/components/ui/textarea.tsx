import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  /** Applies to the wrapper so the field can participate in grid layouts. */
  className?: string;
  textareaClassName?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, textareaClassName, label, error, hint, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || props.name || generatedId;

    return (
      <div className={cn("space-y-1.5", className)}>
        {label ? (
          <label htmlFor={inputId} className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {label}
          </label>
        ) : null}
        <textarea
          id={inputId}
          ref={ref}
          rows={props.rows ?? 3}
          aria-invalid={error ? true : undefined}
          className={cn(
            "flex w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:border-[#E53935]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935]/30 disabled:cursor-not-allowed disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
            error && "border-red-500 focus-visible:ring-red-500/30",
            textareaClassName,
          )}
          {...props}
        />
        {error || hint ? (
          <p className={cn("text-xs", error ? "text-red-600" : "text-slate-400")}>{error || hint}</p>
        ) : null}
      </div>
    );
  },
);
Textarea.displayName = "Textarea";
