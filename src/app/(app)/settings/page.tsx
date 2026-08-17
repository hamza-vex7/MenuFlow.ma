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

const TABS = [
  { value: "account", label: "Compte" },
  { value: "menu", label: "Menu" },
  { value: "notifications", label: "Notifications" },
  { value: "security", label: "Sécurité" },
];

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
      if (!meRes.ok) throw new Error("Chargement impossible.");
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
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveAccount() {
    const errors: Record<string, string> = {};
    if (account.name.trim().length < 2) errors.name = "Nom trop court.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(account.email)) errors.email = "Email invalide.";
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
      if (!res.ok) throw new Error(data.error || "Enregistrement impossible.");
      toast.success("Compte mis à jour");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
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
      if (!res.ok) throw new Error(data.error || "Enregistrement impossible.");
      toast.success("Préférences du menu enregistrées");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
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
      if (!res.ok) throw new Error("Préférence non enregistrée.");
    } catch (error) {
      setPreferences(previous);
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
    }
  }

  async function changePassword() {
    const errors: Record<string, string> = {};
    if (!password.currentPassword) errors.currentPassword = "Mot de passe actuel requis.";
    if (password.newPassword.length < 8) errors.newPassword = "8 caractères minimum.";
    if (password.newPassword !== password.confirmPassword) {
      errors.confirmPassword = "Les mots de passe ne correspondent pas.";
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
      if (!res.ok) throw new Error(data.error || "Changement impossible.");
      toast.success("Mot de passe mis à jour");
      setPassword({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function revokeOtherSessions() {
    setRevoking(true);
    try {
      const res = await fetch("/api/settings/sessions", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Révocation impossible.");
      toast.success(
        data.revoked ? `${data.revoked} session(s) déconnectée(s)` : "Aucune autre session active",
      );
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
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
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Paramètres" subtitle="Gérez votre compte, votre menu et votre sécurité." />

      <Tabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === "account" ? (
        <div className="space-y-5">
          <Section title="Compte" description="Informations de connexion du propriétaire.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Nom complet"
                value={account.name}
                error={accountErrors.name}
                onChange={(e) => setAccount({ ...account, name: e.target.value })}
              />
              <Input
                label="Email"
                type="email"
                value={account.email}
                error={accountErrors.email}
                onChange={(e) => setAccount({ ...account, email: e.target.value })}
              />
            </div>
            <div className="mt-4 flex justify-end">
              <Button loading={savingAccount} onClick={() => void saveAccount()}>
                Enregistrer
              </Button>
            </div>
          </Section>

          <Section
            title="Restaurant"
            description="Nom, coordonnées, identité visuelle et horaires."
            action={
              <Link href="/restaurant">
                <Button variant="outline">Ouvrir</Button>
              </Link>
            }
          >
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Les informations de votre établissement se modifient depuis la page Restaurant.
            </p>
          </Section>

          <Section title="Apparence du tableau de bord" description="Ce réglage ne concerne que votre interface.">
            <div className="grid gap-2 sm:grid-cols-3">
              {[
                { value: "light", label: "Clair", icon: Sun },
                { value: "dark", label: "Sombre", icon: Moon },
                { value: "system", label: "Système", icon: Monitor },
              ].map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTheme(value)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors",
                    theme === value
                      ? "border-[#E53935] bg-red-50 text-[#E53935] dark:bg-red-950/30"
                      : "border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800",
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
        <Section title="Menu" description="Langue, devise et thème du menu public.">
          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Langue"
              value={menu.language}
              onChange={(e) => setMenu({ ...menu, language: e.target.value })}
              options={[
                { value: "fr", label: "Français" },
                { value: "ar", label: "العربية" },
                { value: "en", label: "English" },
              ]}
            />
            <Select
              label="Devise"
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
              label="Thème du menu"
              value={menu.menuTheme}
              onChange={(e) => setMenu({ ...menu, menuTheme: e.target.value })}
              options={[
                { value: "light", label: "Clair" },
                { value: "dark", label: "Sombre" },
              ]}
            />
          </div>
          <div className="mt-4 flex justify-end">
            <Button loading={savingMenu} onClick={() => void saveMenu()}>
              Enregistrer
            </Button>
          </div>
        </Section>
      ) : null}

      {tab === "notifications" ? (
        <Section title="Notifications" description="Choisissez les alertes que vous souhaitez recevoir.">
          <div className="space-y-2">
            <Switch
              label="Nouvelles commandes"
              description="Recevoir une alerte à chaque commande reçue."
              checked={preferences.notifyNewOrders}
              onChange={(checked) => void savePreference({ notifyNewOrders: checked })}
            />
            <Switch
              label="Résumé quotidien"
              description="Un récapitulatif des scans et commandes chaque soir."
              checked={preferences.notifyDailySummary}
              onChange={(checked) => void savePreference({ notifyDailySummary: checked })}
            />
            <Switch
              label="Alertes produits"
              description="Être averti quand un produit est marqué indisponible."
              checked={preferences.notifyProductAlerts}
              onChange={(checked) => void savePreference({ notifyProductAlerts: checked })}
            />
          </div>
          <p className="mt-3 text-xs text-slate-400">Chaque changement est enregistré immédiatement.</p>
        </Section>
      ) : null}

      {tab === "security" ? (
        <div className="space-y-5">
          <Section title="Mot de passe" description="Utilisez au moins 8 caractères.">
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Mot de passe actuel"
                type="password"
                autoComplete="current-password"
                value={password.currentPassword}
                error={passwordErrors.currentPassword}
                onChange={(e) => setPassword({ ...password, currentPassword: e.target.value })}
              />
              <Input
                label="Nouveau mot de passe"
                type="password"
                autoComplete="new-password"
                value={password.newPassword}
                error={passwordErrors.newPassword}
                onChange={(e) => setPassword({ ...password, newPassword: e.target.value })}
              />
              <Input
                label="Confirmer"
                type="password"
                autoComplete="new-password"
                value={password.confirmPassword}
                error={passwordErrors.confirmPassword}
                onChange={(e) => setPassword({ ...password, confirmPassword: e.target.value })}
              />
            </div>
            <div className="mt-4 flex justify-end">
              <Button loading={savingPassword} onClick={() => void changePassword()}>
                Changer le mot de passe
              </Button>
            </div>
          </Section>

          <Section
            title="Sessions actives"
            description="Appareils actuellement connectés à votre compte."
            action={
              <Button variant="outline" loading={revoking} onClick={() => void revokeOtherSessions()}>
                Déconnecter les autres
              </Button>
            }
          >
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {sessions.map((session) => (
                <li key={session.id} className="flex items-center gap-3 py-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800">
                    <Smartphone className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {session.userAgent?.split(")")[0]?.replace(/^Mozilla\/5\.0 \(/, "") || "Appareil inconnu"}
                    </p>
                    <p className="text-xs text-slate-400">
                      Connecté le {dateFormatter.format(new Date(session.createdAt))}
                    </p>
                  </div>
                  {session.isCurrent ? (
                    <span className="shrink-0 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      Cet appareil
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Déconnexion" description="Terminer la session sur cet appareil.">
            <Button variant="outline" className="text-[#E53935]" onClick={() => void logout()}>
              <LogOut className="h-4 w-4" />
              Se déconnecter
            </Button>
          </Section>
        </div>
      ) : null}
    </div>
  );
}
