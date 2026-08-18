"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, AlertTriangle, Save } from "lucide-react";
import { toast } from "sonner";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { Switch } from "@/components/ui/switch";
import { LOCALE_META, LOCALES, type Locale } from "@/lib/i18n-locales";

type LangConfig = {
  fr: boolean;
  en: boolean;
  ar: boolean;
  darija: boolean;
  default: string;
  fallback: string;
  darijaDirection: "ltr" | "rtl";
};

type Completeness = Record<Locale, { total: number; complete: number; percent: number }>;

export default function LanguagesAdminPage() {
  const router = useRouter();
  const [config, setConfig] = useState<LangConfig | null>(null);
  const [completeness, setCompleteness] = useState<Completeness | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [cc, content] = await Promise.all([
      fetch("/api/admin/control-center"),
      fetch("/api/admin/content?view=completeness"),
    ]);
    if (cc.status === 401 || cc.status === 403) {
      router.replace("/forbidden");
      return;
    }
    if (cc.ok) {
      const data = (await cc.json()) as { settings: Record<string, unknown> };
      setConfig({
        fr: Boolean(data.settings["languages.fr"] ?? true),
        en: Boolean(data.settings["languages.en"] ?? true),
        ar: Boolean(data.settings["languages.ar"] ?? true),
        darija: Boolean(data.settings["languages.darija"] ?? true),
        default: String(data.settings["languages.default"] ?? "fr"),
        fallback: String(data.settings["languages.fallback"] ?? "fr"),
        darijaDirection: String(data.settings["languages.darijaDirection"] ?? "rtl") === "ltr" ? "ltr" : "rtl",
      });
    }
    if (content.ok) {
      const data = (await content.json()) as { completeness: Completeness };
      setCompleteness(data.completeness);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  const enabledCount = useMemo(() => {
    if (!config) return 0;
    return LOCALES.filter((l) => config[l]).length;
  }, [config]);

  async function save() {
    if (!config) return;
    if (!config[config.default as Locale]) {
      toast.error("La langue par défaut doit rester activée.");
      return;
    }
    if (enabledCount < 1) {
      toast.error("Au moins une langue doit rester activée.");
      return;
    }
    setSaving(true);
    try {
      const updates = [
        { key: "languages.fr", value: config.fr },
        { key: "languages.en", value: config.en },
        { key: "languages.ar", value: config.ar },
        { key: "languages.darija", value: config.darija },
        { key: "languages.default", value: config.default },
        { key: "languages.fallback", value: config.fallback },
        { key: "languages.darijaDirection", value: config.darijaDirection },
      ];
      const res = await fetch("/api/admin/control-center", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_settings", updates }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Échec");
      toast.success("Langues enregistrées.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  if (!config) {
    return <div className="p-8 text-sm text-muted">Chargement des langues…</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-sidebar px-5 py-4 text-white sm:px-8">
        <div className="mx-auto flex max-w-[1100px] items-center gap-3">
          <LogoMark className="h-8 w-8" />
          <span className="font-semibold">Languages</span>
          <Link href="/admin/control-center" className="ms-auto">
            <Button variant="ghost" className="text-white/80 hover:bg-white/10 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
              Control Center
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] space-y-5 p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-heading">Gestion des langues</h1>
            <p className="mt-1 text-sm text-muted">
              Français, English, العربية et الدارجة المغربية — langues indépendantes.
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin/content">
              <Button variant="outline">Éditer les traductions</Button>
            </Link>
            <Button loading={saving} onClick={() => void save()}>
              <Save className="h-4 w-4" />
              Enregistrer
            </Button>
          </div>
        </div>

        <Section title="Langues disponibles">
          <div className="space-y-3">
            {LOCALES.map((code) => {
              const meta = LOCALE_META[code];
              const enabled = config[code];
              const isDefault = config.default === code;
              const stats = completeness?.[code];
              return (
                <div
                  key={code}
                  className="flex flex-wrap items-center gap-3 rounded-token border border-line bg-card p-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-heading" dir={meta.direction}>
                      {meta.nativeName}
                    </p>
                    <p className="text-xs text-muted">
                      Code <span className="font-mono">{code}</span> · Direction{" "}
                      {code === "darija" ? config.darijaDirection.toUpperCase() : meta.direction.toUpperCase()} ·{" "}
                      {meta.displayName}
                    </p>
                    {stats ? (
                      <p className="mt-1 flex items-center gap-1.5 text-xs">
                        {stats.percent >= 100 ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                        ) : (
                          <AlertTriangle className="h-3.5 w-3.5 text-warning" />
                        )}
                        <span className={stats.percent >= 100 ? "text-success" : "text-warning"}>
                          {stats.percent >= 100 ? "Complete" : `${stats.percent}%`} ({stats.complete}/{stats.total})
                        </span>
                        <Link
                          href={`/admin/content?locale=${code}${stats.percent < 100 ? "&missing=1" : ""}`}
                          className="text-primary underline-offset-2 hover:underline"
                        >
                          Modifier
                        </Link>
                      </p>
                    ) : null}
                  </div>

                  {isDefault ? (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                      Défaut
                    </span>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!enabled}
                      onClick={() => setConfig({ ...config, default: code })}
                    >
                      Définir par défaut
                    </Button>
                  )}

                  <Switch
                    label={enabled ? "Activée" : "Désactivée"}
                    checked={enabled}
                    onChange={(checked) => {
                      if (!checked && isDefault) {
                        toast.error("Impossible de désactiver la langue par défaut.");
                        return;
                      }
                      setConfig({ ...config, [code]: checked });
                    }}
                  />
                </div>
              );
            })}
          </div>
        </Section>

        <Section title="Fallback & direction Darija">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm">
              <span className="font-medium text-secondary-text">Langue de secours</span>
              <select
                className="h-10 w-full rounded-token border border-line bg-card px-3 text-sm"
                value={config.fallback}
                onChange={(e) => setConfig({ ...config, fallback: e.target.value })}
              >
                {LOCALES.map((code) => (
                  <option key={code} value={code}>
                    {LOCALE_META[code].nativeName}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-sm">
              <span className="font-medium text-secondary-text">Direction Darija</span>
              <select
                className="h-10 w-full rounded-token border border-line bg-card px-3 text-sm"
                value={config.darijaDirection}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    darijaDirection: e.target.value === "ltr" ? "ltr" : "rtl",
                  })
                }
              >
                <option value="rtl">RTL (écriture arabe)</option>
                <option value="ltr">LTR (écriture latine)</option>
              </select>
              <span className="block text-xs text-muted">
                Par défaut RTL. Choisissez LTR uniquement si vos textes Darija sont en caractères latins.
              </span>
            </label>
          </div>
        </Section>
      </main>
    </div>
  );
}
