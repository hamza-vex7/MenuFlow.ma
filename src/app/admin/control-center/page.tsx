"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  History,
  LogOut,
  Save,
  Shield,
} from "lucide-react";
import { toast } from "sonner";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { CONTROL_CENTER_SECTIONS } from "@/content/platform-defaults";

type Bundle = {
  settings: Record<string, unknown>;
  flags: {
    id: string;
    key: string;
    name: string;
    description: string;
    enabled: boolean;
    beta: boolean;
    comingSoon: boolean;
    requiredPlan: string | null;
    category: string;
  }[];
  nav: {
    id: string;
    key: string;
    labelKey: string;
    href: string;
    icon: string;
    position: number;
    visible: boolean;
    requiredPlan: string | null;
  }[];
  widgets: { id: string; key: string; name: string; visible: boolean; position: number }[];
  announcements: {
    id: string;
    title: string;
    message: string;
    type: string;
    visible: boolean;
    startsAt: string;
    endsAt: string | null;
  }[];
  brand: Record<string, string>;
  maintenance: Record<string, unknown>;
  registration: Record<string, unknown>;
  plans: {
    id: string;
    key: string;
    name: string;
    price: number;
    maxProducts: number | null;
    maxCategories?: number | null;
    staffAccounts: number;
    whatsappOrdering: boolean;
    analytics: boolean;
    customBranding: boolean;
    customerDb: boolean;
  }[];
};

const SETTING_FIELDS: { key: string; label: string; type?: "text" | "boolean" | "number" | "color" | "textarea" }[] = [
  { key: "general.appName", label: "Application Name" },
  { key: "general.appDescription", label: "Application Description" },
  { key: "general.appUrl", label: "Application URL" },
  { key: "general.defaultLanguage", label: "Default Language" },
  { key: "general.defaultCurrency", label: "Default Currency" },
  { key: "general.timezone", label: "Timezone" },
  { key: "general.supportEmail", label: "Support Email" },
  { key: "general.supportPhone", label: "Support Phone" },
  { key: "general.supportWhatsApp", label: "Support WhatsApp" },
  { key: "publicMenu.showPoweredBy", label: "Show Powered by MenuFlow", type: "boolean" },
  { key: "publicMenu.allowSearch", label: "Allow search", type: "boolean" },
  { key: "publicMenu.allowCart", label: "Allow cart", type: "boolean" },
  { key: "publicMenu.allowWhatsAppOrdering", label: "Allow WhatsApp ordering", type: "boolean" },
  { key: "publicMenu.showAddress", label: "Show address", type: "boolean" },
  { key: "publicMenu.showPhone", label: "Show phone", type: "boolean" },
  { key: "publicMenu.showOpeningHours", label: "Show opening hours", type: "boolean" },
  { key: "publicMenu.showProductImages", label: "Show product images", type: "boolean" },
  { key: "whatsapp.enabled", label: "WhatsApp enabled", type: "boolean" },
  { key: "whatsapp.defaultCountryCode", label: "Default country code" },
  { key: "whatsapp.askCustomerName", label: "Ask customer name", type: "boolean" },
  { key: "whatsapp.askTableNumber", label: "Ask table number", type: "boolean" },
  { key: "whatsapp.askNotes", label: "Ask notes", type: "boolean" },
  { key: "whatsapp.showCustomerPhone", label: "Show customer phone", type: "boolean" },
  { key: "whatsapp.orderTemplate", label: "Order message template", type: "textarea" },
  { key: "qr.enabled", label: "QR enabled", type: "boolean" },
  { key: "qr.logoInside", label: "Logo inside QR", type: "boolean" },
  { key: "qr.defaultColor", label: "Default QR color", type: "color" },
  { key: "qr.defaultBackground", label: "Default QR background", type: "color" },
  { key: "qr.errorCorrection", label: "Error correction (L/M/Q/H)" },
  { key: "qr.defaultSize", label: "Default size", type: "number" },
  { key: "analytics.trackQrScans", label: "Track QR scans", type: "boolean" },
  { key: "analytics.trackMenuViews", label: "Track menu views", type: "boolean" },
  { key: "analytics.trackProductViews", label: "Track product views", type: "boolean" },
  { key: "analytics.trackCart", label: "Track cart", type: "boolean" },
  { key: "analytics.trackOrders", label: "Track orders", type: "boolean" },
  { key: "notifications.emailEnabled", label: "Email notifications", type: "boolean" },
  { key: "notifications.newOrders", label: "New order notifications", type: "boolean" },
  { key: "notifications.subscription", label: "Subscription notifications", type: "boolean" },
  { key: "registration.allowNew", label: "Allow new registrations", type: "boolean" },
  { key: "registration.requireEmailVerification", label: "Require email verification", type: "boolean" },
  { key: "registration.allowGoogleLogin", label: "Allow Google login", type: "boolean" },
  { key: "registration.allowRestaurantCreation", label: "Allow restaurant creation", type: "boolean" },
  { key: "registration.disabledMessage", label: "Registration disabled message", type: "textarea" },
  { key: "maintenance.enabled", label: "Maintenance mode", type: "boolean" },
  { key: "maintenance.title", label: "Maintenance title" },
  { key: "maintenance.description", label: "Maintenance description", type: "textarea" },
  { key: "maintenance.estimatedReturn", label: "Estimated return message" },
  { key: "maintenance.showLogo", label: "Show logo", type: "boolean" },
  { key: "maintenance.allowAdminAccess", label: "Allow admin access", type: "boolean" },
  { key: "languages.fr", label: "French enabled", type: "boolean" },
  { key: "languages.en", label: "English enabled", type: "boolean" },
  { key: "languages.ar", label: "Arabic enabled", type: "boolean" },
  { key: "languages.darija", label: "Darija enabled", type: "boolean" },
  { key: "languages.default", label: "Default language" },
  { key: "languages.fallback", label: "Fallback language" },
  { key: "languages.darijaDirection", label: "Darija direction (rtl|ltr)" },
  { key: "billing.gracePeriodDays", label: "Grace period (days)", type: "number" },
  { key: "billing.trialEnabled", label: "Enable trials for new restaurants", type: "boolean" },
  { key: "billing.trialDurationDays", label: "Trial duration (days)", type: "number" },
  { key: "billing.trialPlan", label: "Trial plan key" },
];

function sectionForKey(key: string) {
  return key.split(".")[0];
}

export default function ControlCenterPage() {
  const router = useRouter();
  const [data, setData] = useState<Bundle | null>(null);
  const [draft, setDraft] = useState<Record<string, unknown>>({});
  const [section, setSection] = useState("general");
  const [saving, setSaving] = useState(false);
  const [versions, setVersions] = useState<{ id: string; label: string; createdAt: string; note: string | null }[]>([]);
  const [annTitle, setAnnTitle] = useState("");
  const [annMessage, setAnnMessage] = useState("");

  const load = useCallback(async () => {
    try {
      const [res, verRes] = await Promise.all([
        fetch("/api/admin/control-center"),
        fetch("/api/admin/control-center?view=versions"),
      ]);
      if (res.status === 401 || res.status === 403) {
        router.replace("/forbidden");
        return;
      }
      if (!res.ok) throw new Error("Control Center indisponible.");
      const bundle = (await res.json()) as Bundle;
      setData(bundle);
      setDraft({ ...bundle.settings });
      if (verRes.ok) {
        const v = (await verRes.json()) as { versions: typeof versions };
        setVersions(v.versions);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = params.get("section");
    if (s) setSection(s);
  }, []);

  const fields = useMemo(() => {
    const map: Record<string, typeof SETTING_FIELDS> = {
      general: SETTING_FIELDS.filter((f) => sectionForKey(f.key) === "general"),
      publicMenu: SETTING_FIELDS.filter((f) => sectionForKey(f.key) === "publicMenu"),
      whatsapp: SETTING_FIELDS.filter((f) => sectionForKey(f.key) === "whatsapp"),
      qr: SETTING_FIELDS.filter((f) => sectionForKey(f.key) === "qr"),
      analytics: SETTING_FIELDS.filter((f) => sectionForKey(f.key) === "analytics"),
      notifications: SETTING_FIELDS.filter((f) => sectionForKey(f.key) === "notifications"),
      security: SETTING_FIELDS.filter((f) => sectionForKey(f.key) === "registration"),
      maintenance: SETTING_FIELDS.filter((f) => sectionForKey(f.key) === "maintenance"),
      languages: SETTING_FIELDS.filter((f) => sectionForKey(f.key) === "languages"),
      billing: SETTING_FIELDS.filter((f) => sectionForKey(f.key) === "billing"),
      orders: SETTING_FIELDS.filter((f) => f.key.startsWith("whatsapp.") || f.key.startsWith("publicMenu.allow")),
      system: SETTING_FIELDS.filter((f) => f.key.startsWith("general.")),
      limits: [],
    };
    return map[section] ?? map.general;
  }, [section]);

  async function saveSettings() {
    if (!data) return;
    setSaving(true);
    try {
      const updates = Object.keys(draft)
        .filter((key) => draft[key] !== data.settings[key])
        .map((key) => ({ key, value: draft[key] }));
      if (!updates.length) {
        toast.message("Aucun changement.");
        return;
      }
      const res = await fetch("/api/admin/control-center", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_settings", updates }),
      });
      const result = (await res.json()) as { error?: string; notice?: string };
      if (!res.ok) throw new Error(result.error || "Échec");
      toast.success(result.notice || "Enregistré");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  async function toggleFlag(key: string, enabled: boolean) {
    const res = await fetch("/api/admin/control-center", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_flag", key, data: { enabled } }),
    });
    if (!res.ok) {
      toast.error("Impossible de mettre à jour le flag.");
      return;
    }
    toast.success("Feature flag mis à jour.");
    await load();
  }

  async function toggleNav(id: string, visible: boolean) {
    const res = await fetch("/api/admin/control-center", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_nav", id, data: { visible } }),
    });
    if (!res.ok) {
      toast.error("Navigation non mise à jour.");
      return;
    }
    await load();
  }

  async function toggleWidget(key: string, visible: boolean) {
    await fetch("/api/admin/control-center", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_widget", key, data: { visible } }),
    });
    await load();
  }

  async function savePlanLimits(plan: Bundle["plans"][0]) {
    const res = await fetch("/api/admin/control-center", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_plan_limits",
        id: plan.id,
        data: {
          maxProducts: plan.maxProducts,
          maxCategories: plan.maxCategories ?? null,
          staffAccounts: plan.staffAccounts,
          whatsappOrdering: plan.whatsappOrdering,
          analytics: plan.analytics,
          customBranding: plan.customBranding,
          customerDb: plan.customerDb,
        },
      }),
    });
    const result = (await res.json()) as { error?: string; notice?: string };
    if (!res.ok) {
      toast.error(result.error || "Erreur");
      return;
    }
    toast.success(result.notice || "Limites enregistrées");
    await load();
  }

  async function snapshot() {
    const label = `Snapshot ${new Date().toLocaleString("fr-FR")}`;
    const res = await fetch("/api/admin/control-center", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "snapshot", label }),
    });
    if (!res.ok) {
      toast.error("Snapshot impossible.");
      return;
    }
    toast.success("Version enregistrée.");
    await load();
  }

  async function restore(versionId: string) {
    if (!confirm("Restaurer cette configuration ? Une sauvegarde automatique sera créée.")) return;
    const res = await fetch("/api/admin/control-center", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "restore", versionId }),
    });
    if (!res.ok) {
      toast.error("Restauration impossible.");
      return;
    }
    toast.success("Configuration restaurée.");
    await load();
  }

  async function createAnn() {
    if (!annTitle.trim() || !annMessage.trim()) return;
    const res = await fetch("/api/admin/control-center", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_announcement",
        data: { title: annTitle, message: annMessage, type: "info" },
      }),
    });
    if (!res.ok) {
      toast.error("Annonce non créée.");
      return;
    }
    setAnnTitle("");
    setAnnMessage("");
    toast.success("Annonce créée.");
    await load();
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-sidebar px-5 py-4 text-white sm:px-8">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3">
          <LogoMark className="h-8 w-8" />
          <span className="font-semibold">
            MenuFlow <span className="text-muted">Control Center</span>
          </span>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Link href="/admin">
              <Button variant="ghost" className="text-disabled hover:bg-card/10 hover:text-white">
                <ArrowLeft className="h-4 w-4" />
                Admin
              </Button>
            </Link>
            <Link href="/admin/audit-logs">
              <Button variant="ghost" className="text-disabled hover:bg-card/10 hover:text-white">
                <History className="h-4 w-4" />
                Audit
              </Button>
            </Link>
            <Button
              variant="ghost"
              className="text-disabled hover:bg-card/10 hover:text-white"
              onClick={() => void logout()}
            >
              <LogOut className="h-4 w-4" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1400px] gap-5 p-5 lg:grid-cols-[240px_1fr] sm:p-8">
        <aside className="h-fit rounded-card border border-line bg-card p-3">
          <p className="mb-2 flex items-center gap-2 px-2 text-xs font-semibold uppercase tracking-wide text-muted">
            <Shield className="h-3.5 w-3.5" />
            Sections
          </p>
          <nav className="space-y-0.5">
            {CONTROL_CENTER_SECTIONS.map((item) => {
              const isExternal = item.href.includes("/admin/content") || item.href.includes("/admin/pricing") || item.href.includes("/admin/audit");
              const active = section === item.id;
              if (isExternal) {
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="block rounded-token px-3 py-2 text-sm text-secondary-text hover:bg-card-hover"
                  >
                    {item.label}
                  </Link>
                );
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    const url = new URL(window.location.href);
                    url.searchParams.set("section", item.id);
                    window.history.replaceState({}, "", url.toString());
                  }}
                  className={`block w-full rounded-token px-3 py-2 text-left text-sm ${
                    active
                      ? "bg-primary font-medium text-white"
                      : "text-secondary-text hover:bg-card-hover"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-heading">Super Admin Control Center</h1>
            <p className="mt-1 text-sm text-muted">
              Configure MenuFlow safely through structured settings — no arbitrary code execution.
            </p>
          </div>

          {!data ? (
            <Skeleton className="h-96 rounded-card" />
          ) : (
            <>
              {section === "features" ? (
                <Section title="Feature flags">
                  <div className="space-y-3">
                    {data.flags.map((flag) => (
                      <div
                        key={flag.key}
                        className="flex flex-wrap items-center justify-between gap-3 border-b border-divider pb-3"
                      >
                        <div>
                          <p className="font-medium text-heading">{flag.name}</p>
                          <p className="text-xs text-muted">{flag.key}</p>
                          <p className="text-sm text-muted">{flag.description}</p>
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={flag.enabled}
                            onChange={(e) => void toggleFlag(flag.key, e.target.checked)}
                          />
                          {flag.enabled ? "ON" : "OFF"}
                        </label>
                      </div>
                    ))}
                  </div>
                </Section>
              ) : null}

              {section === "navigation" ? (
                <Section title="Navigation">
                  <div className="space-y-3">
                    {data.nav.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 border-b border-divider pb-3"
                      >
                        <div>
                          <p className="font-medium text-heading">{item.href}</p>
                          <p className="text-xs text-muted">
                            {item.labelKey} · {item.icon}
                          </p>
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={item.visible}
                            onChange={(e) => void toggleNav(item.id, e.target.checked)}
                          />
                          Visible
                        </label>
                      </div>
                    ))}
                  </div>
                </Section>
              ) : null}

              {section === "limits" ? (
                <Section title="Plan limits & features">
                  <div className="space-y-4">
                    {data.plans.map((plan, index) => (
                      <div
                        key={plan.id}
                        className="rounded-token border border-line p-4"
                      >
                        <h3 className="font-semibold text-heading">
                          {plan.name} · {plan.price} DH
                        </h3>
                        <div className="mt-3 grid gap-3 sm:grid-cols-3">
                          <Input
                            label="Max products (empty = unlimited)"
                            type="number"
                            value={plan.maxProducts ?? ""}
                            onChange={(e) => {
                              const next = [...data.plans];
                              next[index] = {
                                ...plan,
                                maxProducts: e.target.value === "" ? null : Number(e.target.value),
                              };
                              setData({ ...data, plans: next });
                            }}
                          />
                          <Input
                            label="Max categories"
                            type="number"
                            value={plan.maxCategories ?? ""}
                            onChange={(e) => {
                              const next = [...data.plans];
                              next[index] = {
                                ...plan,
                                maxCategories: e.target.value === "" ? null : Number(e.target.value),
                              };
                              setData({ ...data, plans: next });
                            }}
                          />
                          <Input
                            label="Staff accounts"
                            type="number"
                            value={plan.staffAccounts}
                            onChange={(e) => {
                              const next = [...data.plans];
                              next[index] = { ...plan, staffAccounts: Number(e.target.value) || 1 };
                              setData({ ...data, plans: next });
                            }}
                          />
                        </div>
                        <div className="mt-3 flex flex-wrap gap-4 text-sm">
                          {(
                            [
                              ["whatsappOrdering", "WhatsApp"],
                              ["analytics", "Analytics"],
                              ["customBranding", "Custom branding"],
                              ["customerDb", "Customers"],
                            ] as const
                          ).map(([field, label]) => (
                            <label key={field} className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={Boolean(plan[field])}
                                onChange={(e) => {
                                  const next = [...data.plans];
                                  next[index] = { ...plan, [field]: e.target.checked };
                                  setData({ ...data, plans: next });
                                }}
                              />
                              {label}
                            </label>
                          ))}
                        </div>
                        <Button className="mt-3" size="sm" onClick={() => void savePlanLimits(plan)}>
                          Save {plan.name} limits
                        </Button>
                      </div>
                    ))}
                    <Link href="/admin/pricing" className="text-sm font-medium text-primary hover:underline">
                      Open full Pricing manager →
                    </Link>
                  </div>
                </Section>
              ) : null}

              {section === "announcements" ? (
                <Section title="Platform announcements">
                  <div className="space-y-3">
                    <Input label="Title" value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} />
                    <label className="block text-sm">
                      <span className="mb-1 block font-medium">Message</span>
                      <textarea
                        className="min-h-[80px] w-full rounded-token border border-line px-3 py-2 text-sm"
                        value={annMessage}
                        onChange={(e) => setAnnMessage(e.target.value)}
                      />
                    </label>
                    <Button onClick={() => void createAnn()}>Create announcement</Button>
                    <ul className="space-y-2 pt-2">
                      {data.announcements.map((a) => (
                        <li key={a.id} className="rounded-token border border-divider p-3 text-sm">
                          <p className="font-medium">{a.title}</p>
                          <p className="text-muted">{a.message}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Section>
              ) : null}

              {section === "system" ? (
                <Section title="Configuration versions & widgets">
                  <div className="mb-4 flex flex-wrap gap-2">
                    <Button onClick={() => void snapshot()}>Save snapshot</Button>
                  </div>
                  <ul className="mb-6 space-y-2">
                    {versions.map((v) => (
                      <li
                        key={v.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-token border border-divider px-3 py-2 text-sm"
                      >
                        <span>
                          {v.label}
                          <span className="ml-2 text-xs text-muted">
                            {new Date(v.createdAt).toLocaleString("fr-FR")}
                          </span>
                        </span>
                        <Button size="sm" variant="outline" onClick={() => void restore(v.id)}>
                          Restore
                        </Button>
                      </li>
                    ))}
                  </ul>
                  <h3 className="mb-2 font-semibold">Dashboard widgets</h3>
                  {data.widgets.map((w) => (
                    <label key={w.key} className="mb-2 flex items-center justify-between gap-2 text-sm">
                      <span>{w.name}</span>
                      <input
                        type="checkbox"
                        checked={w.visible}
                        onChange={(e) => void toggleWidget(w.key, e.target.checked)}
                      />
                    </label>
                  ))}
                </Section>
              ) : null}

              {["general", "publicMenu", "whatsapp", "qr", "analytics", "notifications", "security", "maintenance", "languages", "orders", "billing"].includes(
                section,
              ) ? (
                <Section title={`${section} settings`}>
                  <div className="space-y-3">
                    {fields.map((field) => {
                      const value = draft[field.key];
                      if (field.type === "boolean") {
                        return (
                          <label key={field.key} className="flex items-center justify-between gap-3 text-sm">
                            <span>{field.label}</span>
                            <input
                              type="checkbox"
                              checked={Boolean(value)}
                              onChange={(e) => setDraft({ ...draft, [field.key]: e.target.checked })}
                            />
                          </label>
                        );
                      }
                      if (field.type === "textarea") {
                        return (
                          <label key={field.key} className="block text-sm">
                            <span className="mb-1 block font-medium">{field.label}</span>
                            <textarea
                              className="min-h-[100px] w-full rounded-token border border-line px-3 py-2 text-sm"
                              value={String(value ?? "")}
                              onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
                            />
                          </label>
                        );
                      }
                      return (
                        <Input
                          key={field.key}
                          label={field.label}
                          type={field.type === "number" ? "number" : field.type === "color" ? "text" : "text"}
                          value={String(value ?? "")}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              [field.key]:
                                field.type === "number" ? Number(e.target.value) : e.target.value,
                            })
                          }
                        />
                      );
                    })}
                    <Button loading={saving} onClick={() => void saveSettings()}>
                      <Save className="h-4 w-4" />
                      Save / Publish
                    </Button>
                  </div>
                </Section>
              ) : null}

              {section === "branding" ? (
                <Section title="Branding">
                  <p className="mb-3 text-sm text-muted">
                    Use the dedicated branding page for live preview.
                  </p>
                  <Link href="/admin/control-center/branding">
                    <Button>Open Branding studio</Button>
                  </Link>
                </Section>
              ) : null}

              {section === "theme" ? (
                <Section title="Dashboard theme" description="Colors, sidebar, cards, buttons, charts, statuses">
                  <p className="mb-3 text-sm text-muted">
                    The theme editor controls every dashboard color through validated design tokens, with a live
                    preview, presets, light/dark modes, contrast checks, version history and rollback.
                  </p>
                  <Link href="/admin/control-center/theme">
                    <Button>Open Theme editor</Button>
                  </Link>
                </Section>
              ) : null}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
