"use client";

import { Check, Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n-locales";
import { useLocale, useT } from "@/components/content/content-provider";
import { usePlatform } from "@/components/platform/platform-provider";
import { Dropdown, DropdownItem, DropdownLabel } from "@/components/ui/dropdown";

/**
 * Compact language switcher. Shows native language names so users can always
 * identify their language regardless of the current UI locale.
 */
export function LanguageSwitcher({
  className,
  compact = false,
  enabledLocales,
}: {
  className?: string;
  compact?: boolean;
  /** Restrict options (e.g. restaurant-enabled languages). Defaults to platform-enabled. */
  enabledLocales?: Locale[];
}) {
  const router = useRouter();
  const { locale, setLocale } = useLocale();
  const t = useT();
  const { platform } = usePlatform();

  const options = useMemo(() => {
    if (enabledLocales?.length) {
      return enabledLocales.filter((code) => LOCALES.includes(code));
    }
    const langs = platform?.languages;
    if (!langs) return LOCALES;
    return LOCALES.filter((code) => Boolean(langs[code]));
  }, [enabledLocales, platform?.languages]);

  const current = LOCALE_META[locale];

  return (
    <div className={cn("inline-flex", className)}>
      <Dropdown
        align="right"
        trigger={
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-token border border-line bg-card px-2.5 text-sm font-medium text-secondary-text transition-colors hover:bg-card-hover",
              compact ? "h-9" : "h-10",
            )}
            aria-label={t("language.choose")}
          >
            <Languages className="h-4 w-4 shrink-0 text-muted" />
            {compact ? (
              <span className="uppercase tracking-wide">{locale === "darija" ? "DAR" : locale}</span>
            ) : (
              <span className="max-w-[9rem] truncate">{current.nativeName}</span>
            )}
          </span>
        }
      >
        {(close) => (
          <>
            <DropdownLabel>{t("language.label")}</DropdownLabel>
            {options.map((code) => {
              const meta = LOCALE_META[code];
              const active = code === locale;
              return (
                <DropdownItem
                  key={code}
                  onClick={() => {
                    setLocale(code);
                    close();
                    router.refresh();
                  }}
                  className={cn(active && "bg-surface font-medium text-primary")}
                >
                  <span className="flex min-w-0 flex-1 items-center gap-2">
                    <span className="w-8 shrink-0 text-[10px] uppercase text-muted">
                      {code === "darija" ? "dar" : code}
                    </span>
                    <span className="truncate" dir={meta.direction}>
                      {meta.nativeName}
                    </span>
                  </span>
                  {active ? <Check className="h-4 w-4 shrink-0 text-primary" /> : null}
                </DropdownItem>
              );
            })}
          </>
        )}
      </Dropdown>
    </div>
  );
}
