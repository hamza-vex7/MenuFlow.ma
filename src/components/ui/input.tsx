import * as React from "react";
import { cn } from "@/lib/utils";

const controlClasses =
  "flex h-[var(--mf-btn-height)] w-full rounded-token border border-[var(--mf-input-border)] bg-[var(--mf-input-bg)] px-3 py-2 text-sm text-[var(--mf-input-text)] placeholder:text-[var(--mf-input-placeholder)] transition-colors focus-visible:border-[var(--mf-input-focus)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mf-input-focus)]/30 disabled:cursor-not-allowed disabled:bg-surface disabled:text-disabled";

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
          <label htmlFor={inputId} className="text-sm font-medium text-secondary-text">
            {label}
          </label>
        ) : null}
        <input
          id={inputId}
          ref={ref}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${inputId}-help` : undefined}
          className={cn(controlClasses, error && "border-danger focus-visible:ring-danger/30", inputClassName)}
          {...props}
        />
        {error || hint ? (
          <p id={`${inputId}-help`} className={cn("text-xs", error ? "text-danger" : "text-muted")}>
            {error || hint}
          </p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = "Input";

export { controlClasses };
