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
          <label htmlFor={inputId} className="text-sm font-medium text-secondary-text">
            {label}
          </label>
        ) : null}
        <textarea
          id={inputId}
          ref={ref}
          rows={props.rows ?? 3}
          aria-invalid={error ? true : undefined}
          className={cn(
            "flex w-full rounded-token border border-[var(--mf-input-border)] bg-[var(--mf-input-bg)] px-3 py-2 text-sm text-[var(--mf-input-text)] placeholder:text-[var(--mf-input-placeholder)] transition-colors focus-visible:border-[var(--mf-input-focus)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mf-input-focus)]/30 disabled:cursor-not-allowed disabled:bg-surface",
            error && "border-danger focus-visible:ring-danger/30",
            textareaClassName,
          )}
          {...props}
        />
        {error || hint ? (
          <p className={cn("text-xs", error ? "text-danger" : "text-muted")}>{error || hint}</p>
        ) : null}
      </div>
    );
  },
);
Textarea.displayName = "Textarea";
