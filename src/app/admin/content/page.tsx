"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  History,
  LogOut,
  Pencil,
  Save,
  Search,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { CONTENT_CATEGORIES } from "@/content/defaults";
import { LOCALE_LABELS, type Locale } from "@/lib/i18n-locales";
import { interpolate } from "@/lib/content-utils";

type Entry = {
  key: string;
  locale: Locale;
  value: string;
  category: string;
  description: string;
  format: "plain" | "rich";
  status: "draft" | "published";
  source: "database" | "default";
  draftValue?: string | null;
  id?: string;
  variables: string[];
};

type HistoryRow = {
  id: string;
  oldValue: string | null;
  newValue: string;
  changedBy: string | null;
  note: string | null;
  createdAt: string;
};

const PAGE_SIZE = 25;

export default function AdminContentPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [locale, setLocale] = useState<Locale>("fr");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [editValue, setEditValue] = useState("");
  const [confirmMissing, setConfirmMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkDraft, setBulkDraft] = useState<Record<string, string>>({});
  const [previewVars, setPreviewVars] = useState({
    restaurantName: "Le Petit Café",
    userName: "Sophie",
    planName: "Pro",
    price: "99",
    currency: "DH",
    count: "12",
    date: "16 août 2026",
  });

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        locale,
        category,
        status,
        q,
      });
      const res = await fetch(`/api/admin/content?${params}`);
      if (res.status === 401 || res.status === 403) {
        router.replace("/forbidden");
        return;
      }
      if (!res.ok) throw new Error("Chargement du contenu impossible.");
      const data = (await res.json()) as { entries: Entry[] };
      setEntries(data.entries);
      setBulkDraft(Object.fromEntries(data.entries.map((e) => [e.key, e.value])));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Une erreur est survenue.");
    }
  }, [locale, category, status, q, router]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(0);
  }, [locale, category, status, q]);

  const pageEntries = useMemo(() => {
    if (!entries) return [];
    return entries.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  }, [entries, page]);

  const pageCount = Math.max(1, Math.ceil((entries?.length ?? 0) / PAGE_SIZE));

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  async function openEdit(entry: Entry) {
    setEditing(entry);
    setEditValue(entry.draftValue || entry.value);
    setConfirmMissing(false);
    setError(null);
    setHistory([]);
    if (entry.id) {
      const res = await fetch(`/api/admin/content?contentId=${entry.id}`);
      if (res.ok) {
        const data = (await res.json()) as { history: HistoryRow[] };
        setHistory(data.history);
      }
    }
  }

  async function save(opts?: { draft?: boolean; confirm?: boolean }) {
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: editing.key,
          locale,
          value: editValue,
          category: editing.category,
          description: editing.description,
          format: editing.format,
          saveAsDraft: opts?.draft ?? false,
          status: opts?.draft ? "draft" : "published",
          confirmMissingVariables: opts?.confirm || confirmMissing,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        notice?: string;
        code?: string;
      };
      if (!res.ok) {
        if (data.error?.includes("variable")) {
          setConfirmMissing(true);
        }
        setError(data.error || "Enregistrement impossible.");
        return;
      }
      toast.success(data.notice || "Contenu enregistré.");
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  }

  async function restore(versionId: string) {
    if (!confirm("Restaurer cette version ?")) return;
    const res = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "restore", versionId }),
    });
    const data = (await res.json()) as { error?: string; notice?: string };
    if (!res.ok) {
      toast.error(data.error || "Restauration impossible.");
      return;
    }
    toast.success(data.notice || "Version restaurée.");
    setEditing(null);
    await load();
  }

  async function saveBulk() {
    if (!entries) return;
    setSaving(true);
    try {
      const items = entries
        .filter((e) => bulkDraft[e.key] !== undefined && bulkDraft[e.key] !== e.value)
        .map((e) => ({
          key: e.key,
          locale,
          value: bulkDraft[e.key],
          category: e.category,
          description: e.description,
          format: e.format,
          status: "published" as const,
          confirmMissingVariables: true,
        }));
      if (!items.length) {
        toast.message("Aucune modification.");
        return;
      }
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "bulk", items }),
      });
      const data = (await res.json()) as { saved: number; errors: string[] };
      if (!res.ok) throw new Error("Enregistrement groupé impossible.");
      toast.success(`${data.saved} texte(s) mis à jour.`);
      if (data.errors?.length) toast.error(data.errors[0]);
      setBulkMode(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur.");
    } finally {
      setSaving(false);
    }
  }

  async function onImportFile(file: File) {
    try {
      const text = await file.text();
      let rows: { key: string; locale: string; value: string }[] = [];
      if (file.name.endsWith(".json")) {
        rows = JSON.parse(text) as typeof rows;
      } else {
        const lines = text.split(/\r?\n/).slice(1);
        rows = lines
          .filter(Boolean)
          .map((line) => {
            const parts = line.match(/("([^"]|"")*"|[^,]+)/g) ?? [];
            const clean = (v: string) => v.replace(/^"|"$/g, "").replace(/""/g, '"');
            return {
              key: clean(parts[0] ?? ""),
              locale: clean(parts[1] ?? ""),
              value: clean(parts[2] ?? ""),
            };
          });
      }
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import", rows }),
      });
      const data = (await res.json()) as { imported: number; errors: string[] };
      if (!res.ok) throw new Error("Import impossible.");
      toast.success(`${data.imported} entrée(s) importée(s).`);
      if (data.errors?.length) toast.error(data.errors[0]);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Import invalide.");
    }
  }

  const previewText = editing
    ? interpolate(editValue, previewVars)
    : "";

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950">
      <header className="bg-[#0F172A] px-5 py-4 text-white sm:px-8">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3">
          <LogoMark className="h-8 w-8" />
          <span className="font-semibold">
            MenuFlow <span className="text-slate-400">Admin</span>
          </span>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Link href="/admin">
              <Button variant="ghost" className="text-slate-300 hover:bg-white/10 hover:text-white">
                <ArrowLeft className="h-4 w-4" />
                Admin
              </Button>
            </Link>
            <Button
              variant="ghost"
              className="text-slate-300 hover:bg-white/10 hover:text-white"
              onClick={() => void logout()}
            >
              <LogOut className="h-4 w-4" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] space-y-5 p-5 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Content Management
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage all application text and translations.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={`/api/admin/content?locale=${locale}&format=json`}>
              <Button variant="outline">
                <Download className="h-4 w-4" />
                Export JSON
              </Button>
            </a>
            <a href={`/api/admin/content?locale=${locale}&format=csv`}>
              <Button variant="outline">
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </a>
            <label className="inline-flex cursor-pointer">
              <span className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium dark:border-slate-700 dark:bg-slate-900">
                <Upload className="h-4 w-4" />
                Import
              </span>
              <input
                type="file"
                accept=".json,.csv"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void onImportFile(file);
                  e.target.value = "";
                }}
              />
            </label>
            <Button variant={bulkMode ? "default" : "outline"} onClick={() => setBulkMode((v) => !v)}>
              {bulkMode ? "Quitter édition groupée" : "Édition groupée"}
            </Button>
          </div>
        </div>

        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-4">
          <label className="relative block sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search content..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            {(Object.keys(LOCALE_LABELS) as Locale[]).map((code) => (
              <option key={code} value={code}>
                {LOCALE_LABELS[code]}
              </option>
            ))}
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="all">All categories</option>
            {CONTENT_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950 sm:col-span-1"
          >
            <option value="all">All status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        {bulkMode ? (
          <Section title="Édition groupée">
            <div className="space-y-3">
              {(entries ?? []).slice(0, 40).map((entry) => (
                <label key={entry.key} className="block text-sm">
                  <span className="mb-1 block font-mono text-xs text-slate-500">{entry.key}</span>
                  <textarea
                    className="min-h-[64px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                    value={bulkDraft[entry.key] ?? entry.value}
                    onChange={(e) =>
                      setBulkDraft((prev) => ({ ...prev, [entry.key]: e.target.value }))
                    }
                  />
                </label>
              ))}
              <Button loading={saving} onClick={() => void saveBulk()}>
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </div>
          </Section>
        ) : null}

        {!entries ? (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-slate-500">
              {entries.length} résultat(s) · page {page + 1}/{pageCount}
            </p>
            {pageEntries.map((entry) => (
              <article
                key={entry.key}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      {entry.category}
                      {entry.status === "draft" ? " · Draft" : ""}
                      {entry.source === "default" ? " · default" : ""}
                    </p>
                    <p className="mt-1 font-mono text-sm text-[#E53935]">{entry.key}</p>
                    <p className="mt-2 whitespace-pre-wrap text-slate-800 dark:text-slate-100">
                      {entry.value}
                    </p>
                    {entry.description ? (
                      <p className="mt-1 text-xs text-slate-400">{entry.description}</p>
                    ) : null}
                  </div>
                  <Button variant="outline" onClick={() => void openEdit(entry)}>
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                </div>
              </article>
            ))}

            <div className="flex items-center justify-between gap-3">
              <Button variant="outline" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={page + 1 >= pageCount}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </main>

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-4 sm:items-center">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Edit Content</h2>
                <p className="mt-1 font-mono text-xs text-slate-500">{editing.key}</p>
              </div>
              <button
                type="button"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                onClick={() => setEditing(null)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <p className="text-sm text-slate-500">
                Category: <span className="font-medium text-slate-800">{editing.category}</span>
              </p>
              <p className="text-sm text-slate-500">
                Language: <span className="font-medium text-slate-800">{LOCALE_LABELS[locale]}</span>
              </p>
            </div>

            <label className="mt-4 block text-sm">
              <span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">Text</span>
              <textarea
                className="min-h-[140px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
              />
            </label>

            {editing.variables.length ? (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                Variables:{" "}
                {editing.variables.map((v) => (
                  <code key={v} className="mr-2 rounded bg-white px-1.5 py-0.5 text-xs">
                    {`{${v}}`}
                  </code>
                ))}
              </div>
            ) : null}

            <Section title="Preview" className="mt-4">
              <div className="grid gap-2 sm:grid-cols-2">
                {Object.entries(previewVars).map(([k, v]) => (
                  <Input
                    key={k}
                    label={`{${k}}`}
                    value={v}
                    onChange={(e) => setPreviewVars((prev) => ({ ...prev, [k]: e.target.value }))}
                  />
                ))}
              </div>
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-950">
                {editing.format === "rich" ? (
                  <div dangerouslySetInnerHTML={{ __html: previewText }} />
                ) : (
                  <p className="whitespace-pre-wrap">{previewText}</p>
                )}
              </div>
            </Section>

            {error ? (
              <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
                {confirmMissing ? (
                  <button
                    type="button"
                    className="ml-2 font-semibold underline"
                    onClick={() => void save({ confirm: true })}
                  >
                    Save anyway
                  </button>
                ) : null}
              </p>
            ) : null}

            {history.length ? (
              <div className="mt-4 space-y-2">
                <p className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <History className="h-4 w-4" /> History
                </p>
                {history.slice(0, 8).map((row) => (
                  <div
                    key={row.id}
                    className="rounded-xl border border-slate-100 px-3 py-2 text-sm dark:border-slate-800"
                  >
                    <p className="text-xs text-slate-400">
                      {new Date(row.createdAt).toLocaleString("fr-FR")} · {row.note || "update"}
                    </p>
                    <p className="mt-1 line-clamp-2 text-slate-600">{row.newValue}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2"
                      onClick={() => void restore(row.id)}
                    >
                      Restore previous
                    </Button>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-5 flex flex-wrap gap-2">
              <Button loading={saving} onClick={() => void save()}>
                <Save className="h-4 w-4" />
                Save / Publish
              </Button>
              <Button variant="outline" loading={saving} onClick={() => void save({ draft: true })}>
                Save Draft
              </Button>
              <Button variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
