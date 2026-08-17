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
import { defaultLocale, type Locale } from "@/lib/i18n-locales";
import { tSync } from "@/services/content-client";

type ContentContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  dictionary: Record<string, string>;
  loading: boolean;
  refresh: () => Promise<void>;
  t: (key: string, vars?: Record<string, string | number | null | undefined>) => string;
};

const ContentContext = createContext<ContentContextValue | null>(null);

export function ContentProvider({
  children,
  initialLocale = defaultLocale,
  initialDictionary,
}: {
  children: ReactNode;
  initialLocale?: Locale;
  initialDictionary?: Record<string, string>;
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

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem("menuflow_locale", next);
      document.documentElement.lang = next;
      document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("menuflow_locale") as Locale | null;
      if (stored && stored !== locale) setLocaleState(stored);
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const translate = useCallback(
    (key: string, vars?: Record<string, string | number | null | undefined>) =>
      tSync(dictionary, key, locale, vars),
    [dictionary, locale],
  );

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      dictionary,
      loading,
      refresh,
      t: translate,
    }),
    [locale, setLocale, dictionary, loading, refresh, translate],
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
