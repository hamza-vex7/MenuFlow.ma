import Image from "next/image";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative block h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-black",
        className,
      )}
    >
      <Image
        src="/brand/menuflow-mark.png"
        alt=""
        fill
        sizes="64px"
        className="object-contain"
        priority
      />
    </span>
  );
}

export function BrandLockup({
  className,
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/brand/menuflow-lockup.png"
      alt="MenuFlow"
      width={944}
      height={780}
      priority={priority}
      className={cn("h-auto w-40 object-contain", className)}
    />
  );
}

export function Logo({
  className,
  subtitle,
  dark,
}: {
  className?: string;
  subtitle?: string;
  dark?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <span>
        <span className={cn("block text-[15px] font-semibold leading-tight tracking-tight", dark ? "text-white" : "text-slate-900 dark:text-white")}>
          MenuFlow
        </span>
        {subtitle ? <span className="block text-[11px] text-slate-400">{subtitle}</span> : null}
      </span>
    </div>
  );
}
