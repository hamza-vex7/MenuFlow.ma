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

const NAV = [
  { href: "/dashboard", key: "nav.dashboard", icon: LayoutDashboard },
  { href: "/restaurant", key: "nav.restaurant", icon: Store },
  { href: "/menu", key: "nav.menu", icon: UtensilsCrossed },
  { href: "/orders", key: "nav.orders", icon: ShoppingBag },
  { href: "/qr-code", key: "nav.qrCode", icon: QrCode },
  { href: "/customers", key: "nav.customers", icon: Users },
  { href: "/analytics", key: "nav.analytics", icon: BarChart3 },
  { href: "/settings", key: "nav.settings", icon: Settings },
  { href: "/subscription", key: "nav.subscription", icon: CreditCard },
] as const;

export type ShellUser = { name: string; email: string; avatarUrl?: string | null };
export type ShellRestaurant = { name: string; logoUrl?: string | null; slug: string; planLabel: string };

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
    <div className="flex h-full flex-col bg-[#0F172A]">
      <div className="flex items-center justify-between px-5 py-5">
        <Logo dark />
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Fermer le menu"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Navigation principale" className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-[#E53935] font-medium text-white shadow-sm shadow-[#E53935]/25"
                  : "text-slate-400 hover:bg-white/[0.07] hover:text-white",
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
              {t(item.key)}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-4">
        <a
          href="mailto:support@menuflow.app"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-400 transition-colors hover:bg-white/[0.07] hover:text-white"
        >
          <HelpCircle className="h-[18px] w-[18px]" />
          {t("nav.help")}
        </a>

        <Link
          href="/restaurant"
          onClick={() => setDrawerOpen(false)}
          className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 transition-colors hover:bg-white/[0.08]"
        >
          <Avatar name={restaurant.name} src={restaurant.logoUrl} className="h-9 w-9 bg-white/10 text-white" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-white">{restaurant.name}</span>
            <span className="block text-xs text-slate-400">{restaurant.planLabel}</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Fermer le menu"
            className="absolute inset-0 bg-slate-950/50"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[272px] max-w-[85vw] shadow-2xl">{sidebar}</div>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Ouvrir le menu"
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            >
              <MenuIcon className="h-5 w-5" />
            </button>

            <Logo className="lg:hidden" />

            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="relative hidden w-full max-w-sm md:block"
            >
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                placeholder={t("nav.search.placeholder")}
                aria-label={t("nav.search.placeholder")}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E53935]/25 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              />
            </form>

            <div className="ml-auto flex items-center gap-1.5">
              <Link
                href="/orders"
                aria-label="Notifications"
                className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#E53935] ring-2 ring-white dark:ring-slate-950" />
              </Link>

              <Dropdown
                trigger={
                  <span className="flex items-center gap-2 rounded-xl px-1.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                    <Avatar name={restaurant.name} src={restaurant.logoUrl} className="h-8 w-8" />
                    <span className="hidden text-sm font-medium text-slate-700 dark:text-slate-200 sm:block">
                      {restaurant.name}
                    </span>
                    <ChevronRight className="hidden h-4 w-4 rotate-90 text-slate-400 sm:block" />
                  </span>
                }
              >
                {(close) => (
                  <>
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{user.name}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                    <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
                    <DropdownItem onClick={() => { close(); router.push("/settings"); }}>
                      <User className="h-4 w-4" /> Mon profil
                    </DropdownItem>
                    <DropdownItem onClick={() => { close(); router.push("/subscription"); }}>
                      <CreditCard className="h-4 w-4" /> {t("nav.subscription")}
                    </DropdownItem>
                    <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
                    <DropdownLabel>Thème</DropdownLabel>
                    {[
                      { value: "light", label: "Clair", icon: Sun },
                      { value: "dark", label: "Sombre", icon: Moon },
                      { value: "system", label: "Système", icon: Monitor },
                    ].map(({ value, label, icon: Icon }) => (
                      <DropdownItem
                        key={value}
                        onClick={() => setTheme(value)}
                        className={cn(theme === value && "bg-slate-100 font-medium dark:bg-slate-800")}
                      >
                        <Icon className="h-4 w-4" /> {label}
                      </DropdownItem>
                    ))}
                    <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
                    <DropdownItem
                      onClick={() => { close(); void logout(); }}
                      className="text-[#E53935] hover:bg-red-50 dark:hover:bg-red-950/40"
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
