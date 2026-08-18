import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Inter, Noto_Sans_Arabic } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { ContentProvider } from "@/components/content/content-provider";
import { PlatformProvider, type PlatformRuntime } from "@/components/platform/platform-provider";
import { getContentDictionary } from "@/services/content";
import {
  getActiveAnnouncements,
  getBrandConfig,
  getDashboardWidgets,
  getFeatureFlags,
  getLanguageConfig,
  getMaintenanceConfig,
  getNavigationConfig,
  getPublicMenuConfig,
  getQrPlatformConfig,
  getRegistrationConfig,
  getWhatsAppConfig,
} from "@/services/platform-config";
import { getActiveTheme } from "@/services/theme";
import { DEFAULT_DARK_TOKENS, DEFAULT_LIGHT_TOKENS, themeToCss } from "@/content/theme-defaults";
import {
  defaultLocale,
  isLocale,
  localeDirection,
  localeHtmlLang,
  LOCALE_COOKIE,
  resolveLocale,
  type Locale,
} from "@/lib/i18n-locales";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const notoArabic = Noto_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  applicationName: "MenuFlow",
  title: {
    default: "MenuFlow — Menu digital & commandes WhatsApp",
    template: "%s | MenuFlow",
  },
  description:
    "Créez votre menu digital, générez votre QR code et recevez vos commandes via WhatsApp. Conçu pour les restaurants marocains.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "MenuFlow",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8FAFC" },
    { media: "(prefers-color-scheme: dark)", color: "#0F172A" },
  ],
};

async function loadPlatformRuntime(): Promise<PlatformRuntime | null> {
  try {
    const [brand, nav, flags, widgets, announcements, publicMenu, whatsapp, qr, registration, maintenance, theme, languages] =
      await Promise.all([
        getBrandConfig(),
        getNavigationConfig(),
        getFeatureFlags(),
        getDashboardWidgets(),
        getActiveAnnouncements(),
        getPublicMenuConfig(),
        getWhatsAppConfig(),
        getQrPlatformConfig(),
        getRegistrationConfig(),
        getMaintenanceConfig(),
        getActiveTheme(),
        getLanguageConfig(),
      ]);
    return {
      themeCss: theme.css,
      themeName: theme.name,
      brand,
      nav: nav.filter((n) => n.visible),
      flags: flags.map((f) => ({
        key: f.key,
        enabled: f.enabled,
        beta: f.beta,
        comingSoon: f.comingSoon,
        requiredPlan: f.requiredPlan,
      })),
      widgets: widgets.filter((w) => w.visible),
      announcements: announcements.map((a) => ({
        id: a.id,
        title: a.title,
        message: a.message,
        type: a.type,
      })),
      publicMenu,
      whatsapp,
      languages,
      qr,
      registration: {
        allowNew: registration.allowNew,
        allowGoogleLogin: registration.allowGoogleLogin,
        disabledMessage: registration.disabledMessage,
      },
      maintenance,
    };
  } catch {
    return null;
  }
}

async function resolveInitialLocale(): Promise<Locale> {
  try {
    const jar = await cookies();
    const fromCookie = jar.get(LOCALE_COOKIE)?.value;
    if (fromCookie && isLocale(fromCookie)) return fromCookie;
  } catch {
    // cookies() unavailable in some contexts
  }
  return defaultLocale;
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await resolveInitialLocale();
  let dictionary: Record<string, string> = {};
  try {
    dictionary = await getContentDictionary(locale);
  } catch {
    // defaults
  }
  const platform = await loadPlatformRuntime();
  const themeCss = platform?.themeCss ?? themeToCss(DEFAULT_LIGHT_TOKENS, DEFAULT_DARK_TOKENS);
  const dir =
    locale === "darija" && platform?.languages?.darijaDirection
      ? platform.languages.darijaDirection
      : localeDirection(locale);

  return (
    <html
      lang={localeHtmlLang(locale)}
      dir={dir}
      data-locale={locale}
      suppressHydrationWarning
      className={`${inter.variable} ${notoArabic.variable} h-full`}
    >
      <head>
        {/*
          Active dashboard theme from the database. Values are emitted only for
          known tokens after validation, so no arbitrary CSS can be injected.
        */}
        <style id="mf-theme-tokens">{themeCss}</style>
      </head>
      <body className="min-h-full bg-background font-sans text-foreground antialiased">
        <ThemeProvider>
          <PlatformProvider initial={platform}>
            <ContentProvider
              initialLocale={resolveLocale(locale)}
              initialDictionary={dictionary}
              darijaDirection={platform?.languages?.darijaDirection ?? "rtl"}
            >
              {children}
              <ToastProvider />
            </ContentProvider>
          </PlatformProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
