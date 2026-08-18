"use client";

import Link from "next/link";
import { BrandLockup } from "@/components/brand/logo";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { useT } from "@/components/content/content-provider";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const t = useT();
  const highlights = [
    t("auth.shell.highlight.menu"),
    t("auth.shell.highlight.qr"),
    t("auth.shell.highlight.whatsapp"),
  ];

  return (
    <div className="grid min-h-screen bg-card lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-sidebar p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,color-mix(in_srgb,var(--mf-primary)_35%,transparent),transparent_45%),radial-gradient(circle_at_80%_70%,color-mix(in_srgb,var(--mf-primary)_20%,transparent),transparent_40%)]" />

        <div className="relative">
          <Link href="/" aria-label="MenuFlow">
            <BrandLockup priority className="w-44" />
          </Link>
          <h1 className="mt-16 max-w-md text-4xl font-semibold leading-tight tracking-tight">
            {t("auth.shell.headline")}
          </h1>
          <p className="mt-4 max-w-md text-disabled">{t("auth.shell.description")}</p>

          <ul className="mt-8 space-y-3">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-[var(--mf-sidebar-hover-text)]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-primary">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-card border border-white/10 bg-card/5 p-5 backdrop-blur">
          <p className="text-sm text-disabled">{t("auth.shell.socialProof")}</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between gap-3">
            <Link href="/" aria-label="MenuFlow" className="inline-flex lg:hidden">
              <BrandLockup priority className="w-32 rounded-card" />
            </Link>
            <div className="ms-auto">
              <LanguageSwitcher compact />
            </div>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight text-heading">{title}</h2>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>

          <div className="mt-8">{children}</div>

          {footer ? <div className="mt-6 text-center text-sm text-muted">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}
