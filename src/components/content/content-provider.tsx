"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  defaultLocale,
  isLocale,
  isRtlLocale,
  localeHtmlLang,
  LOCALE_COOKIE,
  type Locale,
} from "@/lib/i18n-locales";
import { tSync } from "@/services/content-client";

type ContentContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  dictionary: Record<string, string>;
  loading: boolean;
  refresh: () => Promise<void>;
  t: (key: string, vars?: Record<string, string | number | null | undefined>) => string;
  dir: "ltr" | "rtl";
};

const ContentContext = createContext<ContentContextValue | null>(null);

function applyDocumentLocale(locale: Locale, darijaDirection: "ltr" | "rtl") {
  if (typeof document === "undefined") return;
  document.documentElement.lang = localeHtmlLang(locale);
  const dir = locale === "darija" ? darijaDirection : isRtlLocale(locale) ? "rtl" : "ltr";
  document.documentElement.dir = dir;
  document.documentElement.dataset.locale = locale;
}

function writeLocaleCookie(locale: Locale) {
  try {
    document.cookie = `${LOCALE_COOKIE}=${locale};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`;
  } catch {
    // ignore
  }
}

function readStoredLocale(): Locale | null {
  try {
    const fromStorage = localStorage.getItem(LOCALE_COOKIE) || localStorage.getItem("menuflow_locale");
    if (fromStorage && isLocale(fromStorage)) return fromStorage;
  } catch {
    // ignore
  }
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]+)`));
    if (match?.[1] && isLocale(match[1])) return match[1];
  } catch {
    // ignore
  }
  return null;
}

export function ContentProvider({
  children,
  initialLocale = defaultLocale,
  initialDictionary,
  darijaDirection = "rtl",
}: {
  children: ReactNode;
  initialLocale?: Locale;
  initialDictionary?: Record<string, string>;
  /** Admin-configurable Darija text direction (Arabic script → rtl, Latin → ltr). */
  darijaDirection?: "ltr" | "rtl";
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [dictionary, setDictionary] = useState<Record<string, string>>(initialDictionary ?? {});
  const [loading, setLoading] = useState(!initialDictionary);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/content?locale=${locale}`);
      if (res.ok) {
        const data = (await res.json()) as { dictionary: Record<string, string> };
        setDictionary(data.dictionary ?? {});
      }
    } finally {
      setLoading(false);
    }
  }, [locale]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      try {
        localStorage.setItem(LOCALE_COOKIE, next);
        localStorage.setItem("menuflow_locale", next);
      } catch {
        // ignore
      }
      writeLocaleCookie(next);
      applyDocumentLocale(next, darijaDirection);
      void fetch("/api/settings/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferredLocale: next }),
      }).catch(() => {
        // Guest / unauthenticated — cookie + localStorage are enough.
      });
    },
    [darijaDirection],
  );

  useEffect(() => {
    const stored = readStoredLocale();
    if (stored && stored !== locale) {
      setLocaleState(stored);
      applyDocumentLocale(stored, darijaDirection);
    } else {
      applyDocumentLocale(locale, darijaDirection);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    applyDocumentLocale(locale, darijaDirection);
  }, [locale, darijaDirection]);

  const translate = useCallback(
    (key: string, vars?: Record<string, string | number | null | undefined>) =>
      tSync(dictionary, key, locale, vars),
    [dictionary, locale],
  );

  const dir = locale === "darija" ? darijaDirection : isRtlLocale(locale) ? "rtl" : "ltr";

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      dictionary,
      loading,
      refresh,
      t: translate,
      dir,
    }),
    [locale, setLocale, dictionary, loading, refresh, translate, dir],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error("useContent must be used within ContentProvider");
  }
  return ctx;
}

export function useT() {
  return useContent().t;
}

export function useLocale() {
  const { locale, setLocale, dir } = useContent();
  return { locale, setLocale, dir };
}
