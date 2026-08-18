import Link from "next/link";
import { cookies } from "next/headers";
import { UtensilsCrossed } from "lucide-react";
import { t } from "@/services/content";
import { LOCALE_COOKIE, resolveLocale } from "@/lib/i18n-locales";

/** Localized public page for an unknown or deactivated restaurant slug. */
export default async function PublicMenuNotFound() {
  let locale = resolveLocale(null);
  try {
    const jar = await cookies();
    locale = resolveLocale(jar.get(LOCALE_COOKIE)?.value);
  } catch {
    // keep default locale
  }

  const [title, description] = await Promise.all([
    t("publicMenu.notFound.title", locale),
    t("publicMenu.notFound.description", locale),
  ]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <UtensilsCrossed className="h-6 w-6" />
        </span>
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
        <Link
          href="/"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800"
        >
          MenuFlow
        </Link>
      </div>
    </main>
  );
}
