"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  Bell,
  ChevronRight,
  CreditCard,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Monitor,
  Moon,
  QrCode,
  Search,
  Settings,
  ShoppingBag,
  Store,
  Sun,
  User,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { Avatar } from "@/components/ui/avatar";
import { Dropdown, DropdownItem, DropdownLabel } from "@/components/ui/dropdown";
import { useT } from "@/components/content/content-provider";
import { usePlatform } from "@/components/platform/platform-provider";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";

const ICON_MAP = {
  LayoutDashboard,
  Store,
  UtensilsCrossed,
  ShoppingBag,
  QrCode,
  Users,
  BarChart3,
  Settings,
  CreditCard,
} as const;

const FALLBACK_NAV = [
  { href: "/dashboard", key: "nav.dashboard", icon: "LayoutDashboard" },
  { href: "/restaurant", key: "nav.restaurant", icon: "Store" },
  { href: "/menu", key: "nav.menu", icon: "UtensilsCrossed" },
  { href: "/orders", key: "nav.orders", icon: "ShoppingBag" },
  { href: "/qr-code", key: "nav.qrCode", icon: "QrCode" },
  { href: "/customers", key: "nav.customers", icon: "Users" },
  { href: "/analytics", key: "nav.analytics", icon: "BarChart3" },
  { href: "/settings", key: "nav.settings", icon: "Settings" },
  { href: "/subscription", key: "nav.subscription", icon: "CreditCard" },
] as const;

export type ShellUser = { name: string; email: string; avatarUrl?: string | null };
export type ShellRestaurant = {
  name: string;
  logoUrl?: string | null;
  slug: string;
  planLabel: string;
  plan?: string;
};

export function DashboardShell({
  children,
  user,
  restaurant,
}: {
  children: React.ReactNode;
  user: ShellUser;
  restaurant: ShellRestaurant;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const t = useT();
  const { platform, isFlagEnabled } = usePlatform();

  const navItems = (platform?.nav?.length
    ? platform.nav.map((n) => ({
        href: n.href,
        key: n.labelKey,
        icon: n.icon,
        requiredFlag: n.requiredFlag,
        requiredPlan: n.requiredPlan,
      }))
    : FALLBACK_NAV.map((n) => ({
        href: n.href,
        key: n.key,
        icon: n.icon,
        requiredFlag: null as string | null,
        requiredPlan: null as string | null,
      }))
  ).filter((item) => {
    if (item.requiredFlag && !isFlagEnabled(item.requiredFlag, restaurant.plan)) return false;
    if (item.href === "/customers" && !isFlagEnabled("feature.customers", restaurant.plan)) return false;
    if (item.href === "/analytics" && !isFlagEnabled("feature.analytics", restaurant.plan)) return false;
    if (item.href === "/orders" && !isFlagEnabled("feature.orders", restaurant.plan)) return false;
    if (item.href === "/qr-code" && !isFlagEnabled("feature.qr_codes", restaurant.plan)) return false;
    return true;
  });

  async function logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      toast.error(t("errors.logoutFailed"));
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="flex items-center justify-between px-5 py-5">
        <Logo dark />
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Fermer le menu"
          className="rounded-lg p-1.5 text-sidebar-fg hover:bg-[var(--mf-sidebar-hover)] hover:text-[var(--mf-sidebar-hover-text)] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Navigation principale" className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = ICON_MAP[item.icon as keyof typeof ICON_MAP] ?? LayoutDashboard;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-token px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-sidebar-active font-medium text-sidebar-active-fg shadow-sm"
                  : "text-sidebar-fg hover:bg-[var(--mf-sidebar-hover)] hover:text-[var(--mf-sidebar-hover-text)]",
              )}
            >
              <Icon
                className="h-[18px] w-[18px]"
                style={{
                  color: active ? "var(--mf-sidebar-active-icon)" : "var(--mf-sidebar-icon)",
                }}
              />
              {t(item.key)}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-4">
        <a
          href="mailto:support@menuflow.app"
          className="flex items-center gap-3 rounded-token px-3 py-2.5 text-sm text-sidebar-fg transition-colors hover:bg-[var(--mf-sidebar-hover)] hover:text-[var(--mf-sidebar-hover-text)]"
        >
          <HelpCircle className="h-[18px] w-[18px]" />
          {t("nav.help")}
        </a>

        <Link
          href="/restaurant"
          onClick={() => setDrawerOpen(false)}
          className="mt-2 flex items-center gap-3 rounded-token border border-[var(--mf-sidebar-border)] bg-[var(--mf-sidebar-hover)] px-3 py-3 transition-colors hover:brightness-125"
        >
          <Avatar
            name={restaurant.name}
            src={restaurant.logoUrl}
            className="h-9 w-9 bg-[var(--mf-sidebar-hover)] text-[var(--mf-sidebar-hover-text)]"
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-[var(--mf-sidebar-hover-text)]">
              {restaurant.name}
            </span>
            <span className="block text-xs text-sidebar-fg">{restaurant.planLabel}</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-sidebar-fg" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside
        className="fixed inset-y-0 start-0 z-30 hidden lg:block"
        style={{ width: "var(--mf-sidebar-width)" }}
      >
        {sidebar}
      </aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Fermer le menu"
            className="absolute inset-0 bg-[var(--mf-overlay)]"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute inset-y-0 start-0 w-[272px] max-w-[85vw] shadow-2xl">{sidebar}</div>
        </div>
      ) : null}

      <div className="lg:ps-[var(--mf-sidebar-width)]">
        <header className="sticky top-0 z-20 border-b border-[var(--mf-header-border)] bg-header/95 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Ouvrir le menu"
              className="rounded-token p-2 text-[var(--mf-header-icon)] hover:bg-surface lg:hidden"
            >
              <MenuIcon className="h-5 w-5" />
            </button>

            <Logo className="lg:hidden" />

            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="relative hidden w-full max-w-sm md:block"
            >
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mf-input-placeholder)]" />
              <input
                type="search"
                placeholder={t("nav.search.placeholder")}
                aria-label={t("nav.search.placeholder")}
                className="h-10 w-full rounded-token border border-[var(--mf-input-border)] bg-[var(--mf-search-bg)] ps-9 pe-3 text-sm text-[var(--mf-input-text)] placeholder:text-[var(--mf-input-placeholder)] focus:border-[var(--mf-input-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--mf-input-focus)]/25"
              />
            </form>

            <div className="ms-auto flex items-center gap-1.5">
              <LanguageSwitcher className="sm:hidden" compact />
              <LanguageSwitcher className="hidden sm:inline-flex" />
              <Link
                href="/orders"
                aria-label="Notifications"
                className="relative rounded-token p-2 text-[var(--mf-header-icon)] hover:bg-surface"
              >
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-[var(--mf-header-bg)]" />
              </Link>

              <Dropdown
                trigger={
                  <span className="flex items-center gap-2 rounded-token px-1.5 py-1.5 hover:bg-surface">
                    <Avatar name={restaurant.name} src={restaurant.logoUrl} className="h-8 w-8" />
                    <span className="hidden text-sm font-medium text-[var(--mf-header-text)] sm:block">
                      {restaurant.name}
                    </span>
                    <ChevronRight className="hidden h-4 w-4 rotate-90 text-[var(--mf-header-icon)] sm:block" />
                  </span>
                }
              >
                {(close) => (
                  <>
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-medium text-heading">{user.name}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    </div>
                    <div className="my-1 h-px bg-divider" />
                    <DropdownItem onClick={() => { close(); router.push("/settings"); }}>
                      <User className="h-4 w-4" /> Mon profil
                    </DropdownItem>
                    <DropdownItem onClick={() => { close(); router.push("/subscription"); }}>
                      <CreditCard className="h-4 w-4" /> {t("nav.subscription")}
                    </DropdownItem>
                    <div className="my-1 h-px bg-divider" />
                    <DropdownLabel>Thème</DropdownLabel>
                    {[
                      { value: "light", label: "Clair", icon: Sun },
                      { value: "dark", label: "Sombre", icon: Moon },
                      { value: "system", label: "Système", icon: Monitor },
                    ].map(({ value, label, icon: Icon }) => (
                      <DropdownItem
                        key={value}
                        onClick={() => setTheme(value)}
                        className={cn(theme === value && "bg-surface font-medium")}
                      >
                        <Icon className="h-4 w-4" /> {label}
                      </DropdownItem>
                    ))}
                    <div className="my-1 h-px bg-divider" />
                    <DropdownItem
                      onClick={() => { close(); void logout(); }}
                      className="text-danger hover:bg-danger-bg"
                    >
                      <LogOut className="h-4 w-4" /> {t("nav.logout")}
                    </DropdownItem>
                  </>
                )}
              </Dropdown>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
