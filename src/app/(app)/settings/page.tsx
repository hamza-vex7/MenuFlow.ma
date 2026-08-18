"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, Monitor, Moon, Smartphone, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/ui/section";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useT } from "@/components/content/content-provider";

const TAB_KEYS = [
  { value: "account", key: "settings.tabs.account" },
  { value: "menu", key: "settings.tabs.menu" },
  { value: "notifications", key: "settings.tabs.notifications" },
  { value: "security", key: "settings.tabs.security" },
] as const;

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

type Preferences = {
  notifyNewOrders: boolean;
  notifyDailySummary: boolean;
  notifyProductAlerts: boolean;
};

type SessionRow = {
  id: string;
  userAgent: string | null;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
};

export default function SettingsPage() {
  const t = useT();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState("account");
  const [loading, setLoading] = useState(true);

  const [account, setAccount] = useState({ name: "", email: "" });
  const [accountErrors, setAccountErrors] = useState<Record<string, string>>({});
  const [savingAccount, setSavingAccount] = useState(false);

  const [menu, setMenu] = useState({ language: "fr", currency: "DH", menuTheme: "light" });
  const [savingMenu, setSavingMenu] = useState(false);

  const [preferences, setPreferences] = useState<Preferences>({
    notifyNewOrders: true,
    notifyDailySummary: true,
    notifyProductAlerts: false,
  });

  const [password, setPassword] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [savingPassword, setSavingPassword] = useState(false);

  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [revoking, setRevoking] = useState(false);

  const load = useCallback(async () => {
    try {
      const [meRes, prefsRes, sessionsRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/settings/notifications"),
        fetch("/api/settings/sessions"),
      ]);
      if (!meRes.ok) throw new Error(t("errors.loadFailed"));
      const me = await meRes.json();
      setAccount({ name: me.user.name, email: me.user.email });
      setMenu({
        language: me.restaurant?.language ?? "fr",
        currency: me.restaurant?.currency ?? "DH",
        menuTheme: me.restaurant?.menuTheme ?? "light",
      });
      if (prefsRes.ok) {
        const { preferences: prefs } = await prefsRes.json();
        if (prefs) setPreferences(prefs);
      }
      if (sessionsRes.ok) setSessions((await sessionsRes.json()).sessions ?? []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.generic"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveAccount() {
    const errors: Record<string, string> = {};
    if (account.name.trim().length < 2) errors.name = t("settings.errors.nameShort");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(account.email)) errors.email = t("errors.invalidEmail");
    setAccountErrors(errors);
    if (Object.keys(errors).length) return;

    setSavingAccount(true);
    try {
      const res = await fetch("/api/settings/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: account.name.trim(), email: account.email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("errors.saveFailed"));
      toast.success(t("settings.accountUpdated"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.generic"));
    } finally {
      setSavingAccount(false);
    }
  }

  async function saveMenu() {
    setSavingMenu(true);
    try {
      const res = await fetch("/api/restaurant", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(menu),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("errors.saveFailed"));
      toast.success(t("settings.menuSaved"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.generic"));
    } finally {
      setSavingMenu(false);
    }
  }

  async function savePreference(patch: Partial<Preferences>) {
    const previous = preferences;
    setPreferences({ ...preferences, ...patch });
    try {
      const res = await fetch("/api/settings/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error(t("settings.preferenceFailed"));
    } catch (error) {
      setPreferences(previous);
      toast.error(error instanceof Error ? error.message : t("errors.generic"));
    }
  }

  async function changePassword() {
    const errors: Record<string, string> = {};
    if (!password.currentPassword) errors.currentPassword = t("settings.errors.passwordRequired");
    if (password.newPassword.length < 8) errors.newPassword = t("settings.errors.passwordMin");
    if (password.newPassword !== password.confirmPassword) {
      errors.confirmPassword = t("settings.errors.passwordMismatch");
    }
    setPasswordErrors(errors);
    if (Object.keys(errors).length) return;

    setSavingPassword(true);
    try {
      const res = await fetch("/api/settings/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "password", ...password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("errors.saveFailed"));
      toast.success(t("settings.passwordUpdated"));
      setPassword({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.generic"));
    } finally {
      setSavingPassword(false);
    }
  }

  async function revokeOtherSessions() {
    setRevoking(true);
    try {
      const res = await fetch("/api/settings/sessions", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("errors.saveFailed"));
      toast.success(
        data.revoked ? t("settings.sessionsRevoked", { count: data.revoked }) : t("settings.noOtherSessions"),
      );
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.generic"));
    } finally {
      setRevoking(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-64 rounded-card" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader title={t("settings.title")} subtitle={t("settings.description")} />

      <Tabs tabs={TAB_KEYS.map(({ value, key }) => ({ value, label: t(key) }))} value={tab} onChange={setTab} />

      {tab === "account" ? (
        <div className="space-y-5">
          <Section title={t("settings.account.title")} description={t("settings.account.description")}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t("settings.account.fullName")}
                value={account.name}
                error={accountErrors.name}
                onChange={(e) => setAccount({ ...account, name: e.target.value })}
              />
              <Input
                label={t("auth.login.email")}
                type="email"
                value={account.email}
                error={accountErrors.email}
                onChange={(e) => setAccount({ ...account, email: e.target.value })}
              />
            </div>
            <div className="mt-4 flex justify-end">
              <Button loading={savingAccount} onClick={() => void saveAccount()}>
                {t("buttons.save")}
              </Button>
            </div>
          </Section>

          <Section
            title={t("settings.restaurant.title")}
            description={t("settings.restaurant.description")}
            action={
              <Link href="/restaurant">
                <Button variant="outline">{t("buttons.open")}</Button>
              </Link>
            }
          >
            <p className="text-sm text-muted">{t("settings.restaurant.hint")}</p>
          </Section>

          <Section title={t("settings.appearance.title")} description={t("settings.appearance.description")}>
            <div className="grid gap-2 sm:grid-cols-3">
              {[
                { value: "light", label: t("settings.theme.light"), icon: Sun },
                { value: "dark", label: t("settings.theme.dark"), icon: Moon },
                { value: "system", label: t("settings.theme.system"), icon: Monitor },
              ].map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTheme(value)}
                  className={cn(
                    "flex items-center gap-2 rounded-token border px-4 py-3 text-sm font-medium transition-colors",
                    theme === value
                      ? "border-primary bg-danger-bg text-primary"
                      : "border-line hover:bg-card-hover",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>
          </Section>
        </div>
      ) : null}

      {tab === "menu" ? (
        <Section title={t("nav.menu")} description={t("settings.menu.description")}>
          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label={t("language.label")}
              value={menu.language}
              onChange={(e) => setMenu({ ...menu, language: e.target.value })}
              options={[
                { value: "fr", label: "Français" },
                { value: "ar", label: "العربية" },
                { value: "en", label: "English" },
              ]}
            />
            <Select
              label={t("settings.currency.label")}
              value={menu.currency}
              onChange={(e) => setMenu({ ...menu, currency: e.target.value })}
              options={[
                { value: "DH", label: "Dirham (DH)" },
                { value: "MAD", label: "MAD" },
                { value: "EUR", label: "Euro (€)" },
                { value: "USD", label: "Dollar ($)" },
              ]}
            />
            <Select
              label={t("settings.menu.themeLabel")}
              value={menu.menuTheme}
              onChange={(e) => setMenu({ ...menu, menuTheme: e.target.value })}
              options={[
                { value: "light", label: t("settings.theme.light") },
                { value: "dark", label: t("settings.theme.dark") },
              ]}
            />
          </div>
          <div className="mt-4 flex justify-end">
            <Button loading={savingMenu} onClick={() => void saveMenu()}>
              {t("buttons.save")}
            </Button>
          </div>
        </Section>
      ) : null}

      {tab === "notifications" ? (
        <Section title={t("settings.tabs.notifications")} description={t("settings.notifications.description")}>
          <div className="space-y-2">
            <Switch
              label={t("settings.notifications.newOrders")}
              description={t("settings.notifications.newOrdersDescription")}
              checked={preferences.notifyNewOrders}
              onChange={(checked) => void savePreference({ notifyNewOrders: checked })}
            />
            <Switch
              label={t("settings.notifications.dailySummary")}
              description={t("settings.notifications.dailySummaryDescription")}
              checked={preferences.notifyDailySummary}
              onChange={(checked) => void savePreference({ notifyDailySummary: checked })}
            />
            <Switch
              label={t("settings.notifications.productAlerts")}
              description={t("settings.notifications.productAlertsDescription")}
              checked={preferences.notifyProductAlerts}
              onChange={(checked) => void savePreference({ notifyProductAlerts: checked })}
            />
          </div>
          <p className="mt-3 text-xs text-muted">{t("settings.notifications.autoSave")}</p>
        </Section>
      ) : null}

      {tab === "security" ? (
        <div className="space-y-5">
          <Section title={t("settings.password.title")} description={t("settings.password.description")}>
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label={t("settings.password.current")}
                type="password"
                autoComplete="current-password"
                value={password.currentPassword}
                error={passwordErrors.currentPassword}
                onChange={(e) => setPassword({ ...password, currentPassword: e.target.value })}
              />
              <Input
                label={t("settings.password.new")}
                type="password"
                autoComplete="new-password"
                value={password.newPassword}
                error={passwordErrors.newPassword}
                onChange={(e) => setPassword({ ...password, newPassword: e.target.value })}
              />
              <Input
                label={t("settings.password.confirm")}
                type="password"
                autoComplete="new-password"
                value={password.confirmPassword}
                error={passwordErrors.confirmPassword}
                onChange={(e) => setPassword({ ...password, confirmPassword: e.target.value })}
              />
            </div>
            <div className="mt-4 flex justify-end">
              <Button loading={savingPassword} onClick={() => void changePassword()}>
                {t("buttons.changePassword")}
              </Button>
            </div>
          </Section>

          <Section
            title={t("settings.sessions.title")}
            description={t("settings.sessions.description")}
            action={
              <Button variant="outline" loading={revoking} onClick={() => void revokeOtherSessions()}>
                {t("buttons.disconnectOthers")}
              </Button>
            }
          >
            <ul className="divide-y divide-divider">
              {sessions.map((session) => (
                <li key={session.id} className="flex items-center gap-3 py-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-token bg-surface text-muted">
                    <Smartphone className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-heading">
                      {session.userAgent?.split(")")[0]?.replace(/^Mozilla\/5\.0 \(/, "") ||
                        t("settings.sessions.unknownDevice")}
                    </p>
                    <p className="text-xs text-muted">
                      {t("settings.sessions.connectedAt", {
                        date: dateFormatter.format(new Date(session.createdAt)),
                      })}
                    </p>
                  </div>
                  {session.isCurrent ? (
                    <span className="shrink-0 rounded-lg bg-success-bg px-2 py-1 text-xs font-medium text-success">
                      {t("settings.sessions.thisDevice")}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </Section>

          <Section title={t("settings.logout.title")} description={t("settings.logout.description")}>
            <Button variant="outline" className="text-primary" onClick={() => void logout()}>
              <LogOut className="h-4 w-4" />
              {t("buttons.signOut")}
            </Button>
          </Section>
        </div>
      ) : null}
    </div>
  );
}
