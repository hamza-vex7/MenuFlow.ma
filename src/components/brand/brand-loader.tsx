import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

export function BrandLoader({
  label = "Chargement...",
  fullScreen = false,
  className,
}: {
  label?: string;
  fullScreen?: boolean;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-4 text-center",
        fullScreen && "min-h-screen bg-[#F8FAFC] px-6 dark:bg-slate-950",
        className,
      )}
    >
      <div className="relative">
        <span className="absolute inset-0 animate-ping rounded-2xl bg-[#E53935]/15" aria-hidden="true" />
        <LogoMark className="relative h-16 w-16 rounded-2xl" />
      </div>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}
