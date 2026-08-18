import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-btn text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/40 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--mf-btn-primary-bg)] text-[var(--mf-btn-primary-text)] shadow-sm hover:bg-[var(--mf-btn-primary-hover)]",
        secondary:
          "bg-[var(--mf-btn-secondary-bg)] text-[var(--mf-btn-secondary-text)] hover:bg-[var(--mf-btn-secondary-hover)]",
        outline: "border border-line bg-card text-body hover:bg-card-hover",
        ghost: "text-body hover:bg-surface",
        danger:
          "bg-[var(--mf-btn-danger-bg)] text-[var(--mf-btn-danger-text)] hover:bg-[var(--mf-btn-danger-hover)]",
        success: "bg-success text-[var(--mf-primary-fg)] hover:opacity-90",
      },
      size: {
        default: "h-[var(--mf-btn-height)] px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 px-6 text-base",
        icon: "h-[var(--mf-btn-height)] w-[var(--mf-btn-height)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {children}
    </button>
  ),
);
Button.displayName = "Button";

export { buttonVariants };
