import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";

export function BrandError({
  code,
  title,
  description,
  actionLabel = "Retour au dashboard",
  actionHref = "/dashboard",
  onRetry,
}: {
  code?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  onRetry?: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-6 py-16 dark:bg-slate-950">
      <div className="w-full max-w-md text-center">
        <LogoMark className="mx-auto h-20 w-20 rounded-3xl" />
        {code ? <p className="mt-7 text-5xl font-bold tracking-tight text-[#E53935]">{code}</p> : null}
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
        {description ? <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p> : null}
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-[#E53935] px-5 text-sm font-semibold text-white hover:bg-[#c62828]"
          >
            {actionLabel}
          </button>
        ) : (
          <Link
            href={actionHref}
            className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-[#E53935] px-5 text-sm font-semibold text-white hover:bg-[#c62828]"
          >
            {actionLabel}
          </Link>
        )}
      </div>
    </main>
  );
}
