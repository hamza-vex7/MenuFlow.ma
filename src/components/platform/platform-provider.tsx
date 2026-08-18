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

export type PlatformRuntime = {
  /** Compiled CSS custom properties for the published dashboard theme. */
  themeCss?: string;
  themeName?: string;
  brand: {
    appName: string;
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
    borderRadius: string;
    logoUrl: string;
    markUrl: string;
    buttonStyle: string;
  };
  nav: {
    id: string;
    key: string;
    labelKey: string;
    href: string;
    icon: string;
    position: number;
    visible: boolean;
    requiredPlan: string | null;
    requiredFlag: string | null;
  }[];
  flags: {
    key: string;
    enabled: boolean;
    beta: boolean;
    comingSoon: boolean;
    requiredPlan: string | null;
  }[];
  widgets: { key: string; name: string; visible: boolean; position: number }[];
  announcements: {
    id: string;
    title: string;
    message: string;
    type: string;
  }[];
  publicMenu: Record<string, boolean>;
  whatsapp: {
    enabled: boolean;
    defaultCountryCode: string;
    askCustomerName: boolean;
    askTableNumber: boolean;
    askNotes: boolean;
    showCustomerPhone: boolean;
    orderTemplate: string;
  };
  languages?: {
    fr: boolean;
    en: boolean;
    ar: boolean;
    darija: boolean;
    default: string;
    fallback: string;
    darijaDirection: "ltr" | "rtl";
  };
  qr: {
    enabled: boolean;
    logoInside: boolean;
    defaultColor: string;
    defaultBackground: string;
    errorCorrection: string;
    defaultSize: number;
  };
  registration: {
    allowNew: boolean;
    allowGoogleLogin: boolean;
    disabledMessage: string;
  };
  maintenance: {
    enabled: boolean;
    title: string;
    description: string;
    estimatedReturn: string;
    showLogo: boolean;
    allowAdminAccess: boolean;
  };
};

type Ctx = {
  platform: PlatformRuntime | null;
  loading: boolean;
  refresh: () => Promise<void>;
  isFlagEnabled: (key: string, plan?: string | null) => boolean;
};

const PlatformContext = createContext<Ctx | null>(null);

const PLAN_ORDER = ["FREE", "PRO", "BUSINESS"];

export function PlatformProvider({
  children,
  initial,
}: {
  children: ReactNode;
  initial?: PlatformRuntime | null;
}) {
  const [platform, setPlatform] = useState<PlatformRuntime | null>(initial ?? null);
  const [loading, setLoading] = useState(!initial);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/platform");
      if (res.ok) setPlatform((await res.json()) as PlatformRuntime);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initial) void refresh();
  }, [initial, refresh]);

  // Dashboard colors come from the theme stylesheet injected by the root layout
  // (see /admin/control-center/theme), so branding no longer sets color vars.
  useEffect(() => {
    if (!platform?.themeCss) return;
    const el = document.getElementById("mf-theme-tokens");
    if (el && el.textContent !== platform.themeCss) el.textContent = platform.themeCss;
  }, [platform?.themeCss]);

  const isFlagEnabled = useCallback(
    (key: string, plan?: string | null) => {
      const flag = platform?.flags.find((f) => f.key === key);
      if (!flag) return true;
      if (flag.comingSoon || !flag.enabled) return false;
      if (flag.requiredPlan && plan) {
        const need = PLAN_ORDER.indexOf(flag.requiredPlan);
        const have = PLAN_ORDER.indexOf(plan);
        if (need >= 0 && have >= 0 && have < need) return false;
      }
      return true;
    },
    [platform?.flags],
  );

  const value = useMemo(
    () => ({ platform, loading, refresh, isFlagEnabled }),
    [platform, loading, refresh, isFlagEnabled],
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error("usePlatform must be used within PlatformProvider");
  return ctx;
}
