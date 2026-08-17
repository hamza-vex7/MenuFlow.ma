import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { ContentProvider } from "@/components/content/content-provider";
import { getContentDictionary } from "@/services/content";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let dictionary: Record<string, string> = {};
  try {
    dictionary = await getContentDictionary("fr");
  } catch {
    // defaults via ContentProvider / tSync
  }

  return (
    <html lang="fr" suppressHydrationWarning className={`${inter.variable} h-full`}>
      <body className="min-h-full bg-background font-sans text-foreground antialiased">
        <ThemeProvider>
          <ContentProvider initialLocale="fr" initialDictionary={dictionary}>
            {children}
            <ToastProvider />
          </ContentProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
