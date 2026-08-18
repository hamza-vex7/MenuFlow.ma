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
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16">
      <div className="w-full max-w-md text-center">
        <LogoMark className="mx-auto h-20 w-20 rounded-3xl" />
        {code ? <p className="mt-7 text-5xl font-bold tracking-tight text-primary">{code}</p> : null}
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-heading">{title}</h1>
        {description ? <p className="mt-2 text-sm leading-6 text-muted">{description}</p> : null}
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-7 inline-flex h-11 items-center justify-center rounded-token bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            {actionLabel}
          </button>
        ) : (
          <Link
            href={actionHref}
            className="mt-7 inline-flex h-11 items-center justify-center rounded-token bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            {actionLabel}
          </Link>
        )}
      </div>
    </main>
  );
}
