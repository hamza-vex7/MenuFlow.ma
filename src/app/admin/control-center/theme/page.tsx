"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  Eye,
  History,
  Moon,
  Palette,
  RotateCcw,
  Save,
  Sun,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemePreview } from "@/components/admin/theme-preview";
import {
  THEME_GROUPS,
  THEME_PRESETS,
  THEME_TOKENS,
  TOKEN_BY_KEY,
  auditContrast,
  defaultTokens,
  tokensFromPreset,
  validateTokenValue,
  type ThemeGroupId,
  type ThemeMode,
  type ThemeTokens,
} from "@/content/theme-defaults";

type ThemeRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  isActive: boolean;
  isPreset: boolean;
  hasDraft: boolean;
  versionCount: number;
  light: ThemeTokens;
  dark: ThemeTokens;
  draftLight: ThemeTokens | null;
  draftDark: ThemeTokens | null;
  updatedAt: string;
};

type VersionRow = {
  id: string;
  label: string;
  note: string | null;
  createdAt: string;
};

const HEX6 = /^#[0-9a-fA-F]{6}$/;

export default function ThemeEditorPage() {
  const [themes, setThemes] = useState<ThemeRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<ThemeMode>("light");
  const [light, setLight] = useState<ThemeTokens>(defaultTokens("light"));
  const [dark, setDark] = useState<ThemeTokens>(defaultTokens("dark"));
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [openGroups, setOpenGroups] = useState<ThemeGroupId[]>(["brand", "dashboard", "navigation"]);
  const [versions, setVersions] = useState<VersionRow[]>([]);
  const [showVersions, setShowVersions] = useState(false);
  const [newThemeName, setNewThemeName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const selected = themes.find((t) => t.id === selectedId) ?? null;
  const tokens = mode === "light" ? light : dark;
  const setTokens = mode === "light" ? setLight : setDark;

  const load = useCallback(
    async (keepSelection = true) => {
      const res = await fetch("/api/admin/theme");
      if (!res.ok) {
        toast.error("Chargement des thèmes impossible.");
        return;
      }
      const data = (await res.json()) as { themes: ThemeRow[] };
      setThemes(data.themes);
      setSelectedId((current) => {
        const next =
          (keepSelection && current && data.themes.some((t) => t.id === current) ? current : null) ??
          data.themes.find((t) => t.isActive)?.id ??
          data.themes[0]?.id ??
          null;
        return next;
      });
    },
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  // Load the selected theme's tokens (draft first, so unpublished work resumes).
  useEffect(() => {
    if (!selected) return;
    setLight(selected.draftLight ?? selected.light);
    setDark(selected.draftDark ?? selected.dark);
    setDirty(false);
  }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const issues = useMemo(() => auditContrast(tokens), [tokens]);

  function updateToken(key: string, value: string) {
    setTokens((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  }

  function resetToken(key: string) {
    const def = TOKEN_BY_KEY.get(key);
    if (!def) return;
    updateToken(key, mode === "light" ? def.light : def.dark);
  }

  function applyPreset(slug: string) {
    const preset = THEME_PRESETS.find((p) => p.slug === slug);
    if (!preset) return;
    setLight(tokensFromPreset(preset, "light"));
    setDark(tokensFromPreset(preset, "dark"));
    setDirty(true);
    toast.success(`Preset « ${preset.name} » appliqué. Publiez pour l'activer.`);
  }

  async function post(body: unknown, method: "POST" | "PATCH" = "POST") {
    const res = await fetch("/api/admin/theme", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) throw new Error(json.error || "Échec de l'opération");
    return json;
  }

  async function save(publish: boolean) {
    if (!selected) return;
    const invalid =
      Object.entries(light).find(([key, value]) => !validateTokenValue(key, value).ok) ??
      Object.entries(dark).find(([key, value]) => !validateTokenValue(key, value).ok);
    if (invalid) {
      toast.error(`Valeur invalide: ${TOKEN_BY_KEY.get(invalid[0])?.label ?? invalid[0]}`);
      return;
    }
    setBusy(true);
    try {
      await post({ action: "save", themeId: selected.id, light, dark, publish }, "PATCH");
      toast.success(publish ? "Thème publié." : "Brouillon enregistré.");
      setDirty(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  async function activate() {
    if (!selected) return;
    setBusy(true);
    try {
      await post({ action: "activate", themeId: selected.id }, "PATCH");
      toast.success(`« ${selected.name} » est maintenant le thème actif.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  async function discardDraft() {
    if (!selected) return;
    setBusy(true);
    try {
      await post({ action: "discard_draft", themeId: selected.id }, "PATCH");
      toast.success("Brouillon supprimé.");
      await load();
      setLight(selected.light);
      setDark(selected.dark);
      setDirty(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  async function resetAll() {
    if (!selected) return;
    if (!window.confirm(`Réinitialiser entièrement « ${selected.name} » au thème MenuFlow par défaut ?`)) {
      return;
    }
    setBusy(true);
    try {
      await post({ action: "reset", themeId: selected.id }, "PATCH");
      toast.success("Thème réinitialisé.");
      await load();
      setLight(defaultTokens("light"));
      setDark(defaultTokens("dark"));
      setDirty(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  async function createTheme() {
    const name = newThemeName.trim();
    if (name.length < 2) {
      toast.error("Donnez un nom au thème.");
      return;
    }
    setBusy(true);
    try {
      const res = (await post({ action: "create", name, light, dark })) as { theme?: { id: string } };
      toast.success("Thème créé.");
      setNewThemeName("");
      await load(false);
      if (res.theme?.id) setSelectedId(res.theme.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  async function duplicate() {
    if (!selected) return;
    setBusy(true);
    try {
      const res = (await post({ action: "duplicate", themeId: selected.id })) as {
        theme?: { id: string };
      };
      toast.success("Thème dupliqué.");
      await load(false);
      if (res.theme?.id) setSelectedId(res.theme.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  async function rename() {
    if (!selected) return;
    const name = window.prompt("Nouveau nom du thème", selected.name);
    if (!name) return;
    setBusy(true);
    try {
      await post({ action: "rename", themeId: selected.id, name }, "PATCH");
      toast.success("Thème renommé.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!selected) return;
    if (!window.confirm(`Supprimer « ${selected.name} » ?`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/theme?themeId=${selected.id}`, { method: "DELETE" });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Suppression impossible");
      toast.success("Thème supprimé.");
      setSelectedId(null);
      await load(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  async function snapshot() {
    if (!selected) return;
    const label = window.prompt("Nom de la version", `${selected.name} — ${new Date().toLocaleDateString("fr-FR")}`);
    if (!label) return;
    setBusy(true);
    try {
      await post({ action: "snapshot", themeId: selected.id, label });
      toast.success("Version enregistrée.");
      await loadVersions();
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  const loadVersions = useCallback(async () => {
    if (!selectedId) return;
    const res = await fetch(`/api/admin/theme?view=versions&themeId=${selectedId}`);
    if (!res.ok) return;
    const data = (await res.json()) as { versions: VersionRow[] };
    setVersions(data.versions);
  }, [selectedId]);

  useEffect(() => {
    if (showVersions) void loadVersions();
  }, [showVersions, loadVersions]);

  async function restoreVersion(versionId: string) {
    setBusy(true);
    try {
      await post({ action: "restore_version", versionId }, "PATCH");
      toast.success("Version restaurée.");
      await load();
      const fresh = await fetch("/api/admin/theme").then((r) => r.json() as Promise<{ themes: ThemeRow[] }>);
      const target = fresh.themes.find((t) => t.id === selectedId);
      if (target) {
        setLight(target.light);
        setDark(target.dark);
        setDirty(false);
      }
      await loadVersions();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  async function exportTheme() {
    if (!selected) return;
    const res = await fetch(`/api/admin/theme?view=export&themeId=${selected.id}`);
    if (!res.ok) {
      toast.error("Export impossible.");
      return;
    }
    const payload = await res.json();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `menuflow-theme-${selected.slug}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importTheme(file: File) {
    setBusy(true);
    try {
      const payload = JSON.parse(await file.text());
      const res = (await post({ action: "import", payload })) as { theme?: { id: string } };
      toast.success("Thème importé.");
      await load(false);
      if (res.theme?.id) setSelectedId(res.theme.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "JSON invalide");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 bg-sidebar px-5 py-3 sm:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-2">
          <Palette className="h-5 w-5" style={{ color: "var(--mf-primary)" }} />
          <span className="font-semibold text-white">Éditeur de thème</span>
          {selected ? (
            <span className="text-xs text-white/60">
              {selected.name}
              {selected.isActive ? " · actif" : ""}
              {selected.hasDraft ? " · brouillon" : ""}
              {dirty ? " · modifications non enregistrées" : ""}
            </span>
          ) : null}

          <div className="ml-auto flex flex-wrap items-center gap-1.5">
            <Button
              size="sm"
              variant="ghost"
              className="text-white/80 hover:bg-white/10 hover:text-white"
              onClick={() => setShowVersions((v) => !v)}
            >
              <History className="h-4 w-4" />
              Historique
            </Button>
            <Button
              size="sm"
              variant="secondary"
              loading={busy}
              disabled={!selected}
              onClick={() => void save(false)}
            >
              <Save className="h-4 w-4" />
              Brouillon
            </Button>
            <Button size="sm" loading={busy} disabled={!selected} onClick={() => void save(true)}>
              <Check className="h-4 w-4" />
              Publier
            </Button>
            {selected && !selected.isActive ? (
              <Button size="sm" variant="outline" loading={busy} onClick={() => void activate()}>
                <Eye className="h-4 w-4" />
                Activer
              </Button>
            ) : null}
            <Link href="/admin/control-center">
              <Button size="sm" variant="ghost" className="text-white/80 hover:bg-white/10 hover:text-white">
                <ArrowLeft className="h-4 w-4" />
                Control Center
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1500px] gap-5 p-5 sm:p-8 xl:grid-cols-[420px_1fr]">
        <div className="space-y-4">
          {/* theme list */}
          <Panel title="Thèmes">
            <div className="space-y-1.5">
              {themes.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setSelectedId(theme.id)}
                  className={`flex w-full items-center gap-2 rounded-token border px-3 py-2 text-left text-sm transition-colors ${
                    theme.id === selectedId
                      ? "border-primary bg-primary/10 text-heading"
                      : "border-line bg-card text-body hover:bg-card-hover"
                  }`}
                >
                  <span className="flex gap-1">
                    {["primary", "sidebarBg", "background"].map((key) => (
                      <span
                        key={key}
                        className="h-4 w-4 rounded-full border border-line"
                        style={{ background: theme.light[key] }}
                      />
                    ))}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{theme.name}</span>
                  {theme.isActive ? (
                    <span className="rounded-full bg-success-bg px-2 py-0.5 text-[10px] font-medium text-success">
                      Actif
                    </span>
                  ) : null}
                  {theme.hasDraft ? (
                    <span className="rounded-full bg-warning-bg px-2 py-0.5 text-[10px] font-medium text-warning">
                      Brouillon
                    </span>
                  ) : null}
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <Button size="sm" variant="outline" disabled={!selected} onClick={() => void duplicate()}>
                <Copy className="h-3.5 w-3.5" />
                Dupliquer
              </Button>
              <Button size="sm" variant="outline" disabled={!selected} onClick={() => void rename()}>
                Renommer
              </Button>
              <Button size="sm" variant="outline" disabled={!selected} onClick={() => void exportTheme()}>
                <Download className="h-3.5 w-3.5" />
                Exporter
              </Button>
              <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()}>
                <Upload className="h-3.5 w-3.5" />
                Importer
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void importTheme(file);
                }}
              />
              {selected && !selected.isActive && !selected.isPreset ? (
                <Button size="sm" variant="danger" onClick={() => void remove()}>
                  <Trash2 className="h-3.5 w-3.5" />
                  Supprimer
                </Button>
              ) : null}
            </div>

            <div className="mt-3 flex items-end gap-2 border-t border-line pt-3">
              <Input
                className="flex-1"
                label="Nouveau thème (depuis les couleurs actuelles)"
                placeholder="My Restaurant SaaS Theme"
                value={newThemeName}
                onChange={(e) => setNewThemeName(e.target.value)}
              />
              <Button size="sm" loading={busy} onClick={() => void createTheme()}>
                Créer
              </Button>
            </div>
          </Panel>

          {/* presets */}
          <Panel title="Presets">
            <div className="grid grid-cols-2 gap-2">
              {THEME_PRESETS.map((preset) => (
                <button
                  key={preset.slug}
                  type="button"
                  onClick={() => applyPreset(preset.slug)}
                  className="rounded-token border border-line bg-card p-2.5 text-left transition-colors hover:bg-card-hover"
                >
                  <span className="mb-1.5 flex gap-1">
                    {[preset.light.primary, preset.light.sidebarBg, preset.light.background].map((c, i) => (
                      <span
                        key={i}
                        className="h-4 w-4 rounded-full border border-line"
                        style={{ background: c }}
                      />
                    ))}
                  </span>
                  <span className="block text-xs font-medium text-heading">{preset.name}</span>
                  <span className="block text-[11px] text-muted">{preset.description}</span>
                </button>
              ))}
            </div>
          </Panel>

          {/* mode + contrast */}
          <Panel title="Mode d'édition">
            <div className="flex gap-1.5">
              {(
                [
                  ["light", "Thème clair", Sun],
                  ["dark", "Thème sombre", Moon],
                ] as const
              ).map(([value, label, Icon]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMode(value)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-token border px-3 py-2 text-xs font-medium transition-colors ${
                    mode === value
                      ? "border-primary bg-primary/10 text-heading"
                      : "border-line bg-card text-muted hover:bg-card-hover"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {issues.length ? (
              <div className="mt-3 space-y-2 rounded-token bg-warning-bg p-3">
                <p className="flex items-center gap-1.5 text-xs font-medium text-warning">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Avertissement d&apos;accessibilité
                </p>
                {issues.map((issue) => (
                  <div key={issue.tokenKey} className="text-[11px] text-warning">
                    <span className="font-medium">{issue.label}</span> sur {issue.againstLabel} : contraste{" "}
                    {issue.ratio}:1 ({issue.level === "fail" ? "insuffisant" : "AA grand texte seulement"}).
                    <button
                      type="button"
                      className="ml-1 inline-flex items-center gap-1 underline"
                      onClick={() => updateToken(issue.tokenKey, issue.suggestion)}
                    >
                      <Wand2 className="h-3 w-3" />
                      Proposer {issue.suggestion}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-[11px] text-muted">
                Contrastes conformes (≥ 4.5:1) sur les paires vérifiées.
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-1.5">
              <Button size="sm" variant="outline" disabled={!selected} onClick={() => void snapshot()}>
                <History className="h-3.5 w-3.5" />
                Enregistrer une version
              </Button>
              {selected?.hasDraft ? (
                <Button size="sm" variant="outline" onClick={() => void discardDraft()}>
                  Annuler le brouillon
                </Button>
              ) : null}
              <Button size="sm" variant="danger" disabled={!selected} onClick={() => void resetAll()}>
                <RotateCcw className="h-3.5 w-3.5" />
                Réinitialiser le thème
              </Button>
            </div>
          </Panel>

          {/* token groups */}
          {THEME_GROUPS.map((group) => {
            const groupTokens = THEME_TOKENS.filter((t) => t.group === group.id);
            const open = openGroups.includes(group.id);
            return (
              <div key={group.id} className="overflow-hidden rounded-card border border-line bg-card">
                <button
                  type="button"
                  onClick={() =>
                    setOpenGroups((prev) =>
                      prev.includes(group.id) ? prev.filter((g) => g !== group.id) : [...prev, group.id],
                    )
                  }
                  className="flex w-full items-center gap-2 px-4 py-3 text-left"
                >
                  <span className="text-sm font-semibold text-heading">{group.label}</span>
                  <span className="text-[11px] text-muted">{group.description}</span>
                  <span className="ml-auto text-xs text-muted">{open ? "−" : "+"}</span>
                </button>
                {open ? (
                  <div className="space-y-2.5 border-t border-line p-4">
                    {groupTokens.map((token) => (
                      <TokenField
                        key={token.key}
                        tokenKey={token.key}
                        value={tokens[token.key] ?? ""}
                        onChange={(value) => updateToken(token.key, value)}
                        onReset={() => resetToken(token.key)}
                        mode={mode}
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* preview */}
        <div className="space-y-4">
          <div className="xl:sticky xl:top-24">
            <div className="mb-2 flex items-center gap-2">
              <p className="text-sm font-semibold text-heading">Aperçu en direct</p>
              <span className="text-[11px] text-muted">
                {mode === "light" ? "Mode clair" : "Mode sombre"} · non publié
              </span>
            </div>
            <ThemePreview tokens={tokens} dark={mode === "dark"} />

            {showVersions ? (
              <Panel title="Historique des versions" className="mt-4">
                {versions.length === 0 ? (
                  <p className="text-xs text-muted">Aucune version enregistrée pour ce thème.</p>
                ) : (
                  <div className="space-y-1.5">
                    {versions.map((version) => (
                      <div
                        key={version.id}
                        className="flex items-center gap-2 rounded-token border border-line px-3 py-2 text-xs"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium text-heading">{version.label}</span>
                          <span className="block text-[11px] text-muted">
                            {new Date(version.createdAt).toLocaleString("fr-FR")}
                            {version.note ? ` · ${version.note}` : ""}
                          </span>
                        </span>
                        <Button size="sm" variant="outline" onClick={() => void restoreVersion(version.id)}>
                          Restaurer
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}

function Panel({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-card border border-line bg-card p-4 ${className}`}>
      <h2 className="mb-3 text-sm font-semibold text-heading">{title}</h2>
      {children}
    </section>
  );
}

function TokenField({
  tokenKey,
  value,
  onChange,
  onReset,
  mode,
}: {
  tokenKey: string;
  value: string;
  onChange: (value: string) => void;
  onReset: () => void;
  mode: ThemeMode;
}) {
  const def = TOKEN_BY_KEY.get(tokenKey);
  if (!def) return null;

  const valid = validateTokenValue(tokenKey, value).ok;
  const isDefault = value === (mode === "light" ? def.light : def.dark);

  if (def.kind !== "color") {
    return (
      <div className="flex items-center gap-2">
        <label className="min-w-0 flex-1 text-xs text-secondary-text" htmlFor={`tok-${tokenKey}`}>
          {def.label}
        </label>
        <select
          id={`tok-${tokenKey}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 rounded-token border border-line bg-card px-2 text-xs text-body"
        >
          {(def.options ?? []).map((option) => (
            <option key={option} value={option}>
              {def.kind === "shadow" ? shadowLabel(option) : option}
            </option>
          ))}
        </select>
        <ResetButton disabled={isDefault} onClick={onReset} />
      </div>
    );
  }

  const pickerValue = HEX6.test(value) ? value : "#000000";

  return (
    <div className="flex items-center gap-2">
      <label className="min-w-0 flex-1 truncate text-xs text-secondary-text" htmlFor={`tok-${tokenKey}`}>
        {def.label}
      </label>
      <span
        className="h-8 w-8 shrink-0 rounded-lg border border-line"
        style={{ background: valid ? value : "transparent" }}
        aria-hidden
      />
      <input
        type="color"
        aria-label={`${def.label} — sélecteur`}
        className="h-8 w-9 shrink-0 cursor-pointer rounded-lg border border-line bg-card"
        value={pickerValue}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
      />
      <input
        id={`tok-${tokenKey}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        className={`h-8 w-[132px] shrink-0 rounded-token border bg-card px-2 font-mono text-[11px] text-body outline-none ${
          valid ? "border-line" : "border-danger"
        }`}
      />
      <ResetButton disabled={isDefault} onClick={onReset} />
    </div>
  );
}

function ResetButton({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title="Réinitialiser"
      className="shrink-0 rounded-lg p-1.5 text-muted transition-colors hover:bg-surface hover:text-body disabled:opacity-30"
    >
      <RotateCcw className="h-3.5 w-3.5" />
    </button>
  );
}

function shadowLabel(value: string) {
  if (value === "none") return "Aucune";
  if (value.includes("0 1px 2px")) return "Subtile";
  if (value.includes("0 4px 12px")) return "Moyenne";
  return "Prononcée";
}
