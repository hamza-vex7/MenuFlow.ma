"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, History, LogOut, Pencil, Save, X } from "lucide-react";
import { toast } from "sonner";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { billingIntervalLabel, currencyDisplay, formatPrice } from "@/lib/money";

type Plan = {
  id: string;
  key: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  currency: string;
  billingInterval: string;
  features: string[];
  maxProducts: number | null;
  maxCategories: number | null;
  staffAccounts: number;
  whatsappOrdering: boolean;
  analytics: boolean;
  customBranding: boolean;
  customerDb: boolean;
  paymentProvider: string | null;
  paymentProviderPriceId: string | null;
  isActive: boolean;
  displayOrder: number;
};

type HistoryRow = {
  id: string;
  adminUserId: string | null;
  oldPriceMinor: number | null;
  newPriceMinor: number | null;
  createdAt: string;
  plan: { name: string; slug: string; key: string };
};

type EditState = {
  name: string;
  slug: string;
  price: string;
  currency: string;
  billingInterval: string;
  description: string;
  tagline: string;
  featuresText: string;
  isActive: boolean;
  displayOrder: string;
  paymentProviderPriceId: string;
  maxProducts: string;
  maxCategories: string;
  staffAccounts: string;
  whatsappOrdering: boolean;
  analytics: boolean;
  customBranding: boolean;
  customerDb: boolean;
};

function parseLimit(raw: string): number | null {
  const value = raw.trim().toLowerCase();
  if (!value || value === "illimité" || value === "unlimited") return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 ? n : null;
}

function toEditState(plan: Plan): EditState {
  return {
    name: plan.name,
    slug: plan.slug,
    price: String(plan.price),
    currency: plan.currency,
    billingInterval: plan.billingInterval,
    description: plan.description,
    tagline: plan.tagline,
    featuresText: plan.features.join("\n"),
    isActive: plan.isActive,
    displayOrder: String(plan.displayOrder),
    paymentProviderPriceId: plan.paymentProviderPriceId ?? "",
    maxProducts: plan.maxProducts == null ? "" : String(plan.maxProducts),
    maxCategories: plan.maxCategories == null ? "" : String(plan.maxCategories),
    staffAccounts: String(plan.staffAccounts),
    whatsappOrdering: plan.whatsappOrdering,
    analytics: plan.analytics,
    customBranding: plan.customBranding,
    customerDb: plan.customerDb,
  };
}

export default function AdminPricingPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [edit, setEdit] = useState<EditState | null>(null);
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    slug: "",
    price: "0",
    featuresText: "",
  });
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/pricing");
      if (res.status === 401 || res.status === 403) {
        router.replace("/forbidden");
        return;
      }
      if (!res.ok) throw new Error("Chargement des tarifs impossible.");
      const data = (await res.json()) as { plans: Plan[]; history: HistoryRow[] };
      setPlans(data.plans);
      setHistory(data.history);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Une erreur est survenue.");
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  function startEdit(plan: Plan) {
    setEditingId(plan.id);
    setEdit(toEditState(plan));
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEdit(null);
    setError(null);
  }

  async function save() {
    if (!editingId || !edit) return;
    setSaving(true);
    setError(null);
    try {
      const price = Number(edit.price.replace(",", "."));
      if (Number.isNaN(price)) {
        setError("Le prix doit être un nombre.");
        return;
      }
      if (price < 0) {
        setError("Le prix doit être supérieur ou égal à 0.");
        return;
      }

      const res = await fetch("/api/admin/pricing", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          name: edit.name.trim(),
          slug: edit.slug.trim().toLowerCase(),
          price,
          currency: edit.currency.trim().toUpperCase(),
          billingInterval: edit.billingInterval,
          description: edit.description,
          tagline: edit.tagline,
          features: edit.featuresText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
          isActive: edit.isActive,
          displayOrder: Number(edit.displayOrder) || 0,
          paymentProviderPriceId: edit.paymentProviderPriceId.trim() || null,
          paymentProvider: edit.paymentProviderPriceId.trim() ? "stripe" : null,
          maxProducts: parseLimit(edit.maxProducts),
          maxCategories: parseLimit(edit.maxCategories),
          staffAccounts: Math.max(1, Number(edit.staffAccounts) || 1),
          whatsappOrdering: edit.whatsappOrdering,
          analytics: edit.analytics,
          customBranding: edit.customBranding,
          customerDb: edit.customerDb,
        }),
      });
      const result = (await res.json()) as { error?: string; notice?: string };
      if (!res.ok) {
        setError(result.error || "Enregistrement impossible.");
        return;
      }
      toast.success(result.notice || "Tarif mis à jour.");
      cancelEdit();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  }

  async function createPlan() {
    setCreating(true);
    setError(null);
    try {
      const price = Number(createForm.price.replace(",", "."));
      const res = await fetch("/api/admin/pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: createForm.name.trim(),
          slug: createForm.slug.trim().toLowerCase(),
          price: Number.isNaN(price) ? 0 : price,
          currency: "MAD",
          billingInterval: "month",
          features: createForm.featuresText.split("\n").map((line) => line.trim()).filter(Boolean),
          isActive: true,
        }),
      });
      const result = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(result.error || "Création impossible.");
        return;
      }
      toast.success("Plan créé. Les abonnements existants ne sont pas affectés.");
      setCreateOpen(false);
      setCreateForm({ name: "", slug: "", price: "0", featuresText: "" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-sidebar px-5 py-4 text-white sm:px-8">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3">
          <LogoMark className="h-8 w-8" />
          <span className="font-semibold">
            MenuFlow <span className="text-muted">Admin</span>
          </span>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/admin/content">
              <Button variant="ghost" className="text-disabled hover:bg-card/10 hover:text-white">
                Contenu
              </Button>
            </Link>
            <Link href="/admin">
              <Button variant="ghost" className="text-disabled hover:bg-card/10 hover:text-white">
                <ArrowLeft className="h-4 w-4" />
                Admin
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

      <main className="mx-auto max-w-[1100px] space-y-5 p-5 sm:p-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-heading">
            Gestion des tarifs
          </h1>
          <p className="mt-1 text-sm text-muted">
            Une seule source de vérité : les modifications s&apos;appliquent immédiatement au
            catalogue. Les abonnements déjà actifs conservent leur tarif contractuel.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setCreateOpen((open) => !open)}>
            {createOpen ? "Fermer" : "Créer un plan"}
          </Button>
          <Link href="/admin/subscriptions" className="inline-flex h-10 items-center text-sm font-medium text-primary hover:underline">
            Voir les abonnements
          </Link>
        </div>

        {createOpen ? (
          <Section title="Nouveau plan">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm">
                Nom
                <Input value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} />
              </label>
              <label className="text-sm">
                Slug
                <Input value={createForm.slug} onChange={(e) => setCreateForm({ ...createForm, slug: e.target.value })} />
              </label>
              <label className="text-sm">
                Prix (MAD / mois)
                <Input type="number" min={0} value={createForm.price} onChange={(e) => setCreateForm({ ...createForm, price: e.target.value })} />
              </label>
              <label className="text-sm sm:col-span-2">
                Fonctionnalités (une par ligne)
                <textarea
                  className="mt-1 min-h-[80px] w-full rounded-token border border-line bg-card px-3 py-2 text-sm"
                  value={createForm.featuresText}
                  onChange={(e) => setCreateForm({ ...createForm, featuresText: e.target.value })}
                />
              </label>
            </div>
            <Button className="mt-3" loading={creating} onClick={() => void createPlan()}>
              Enregistrer le plan
            </Button>
          </Section>
        ) : null}

        {!plans ? (
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-40 rounded-card" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {plans.map((plan) => {
              const isEditing = editingId === plan.id;
              return (
                <article
                  key={plan.id}
                  className="rounded-card border border-line bg-card p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                >
                  {!isEditing || !edit ? (
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-lg font-bold text-heading">{plan.name}</h2>
                          {!plan.isActive ? (
                            <span className="rounded-full bg-surface px-2 py-0.5 text-xs text-muted">
                              Inactif
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-sm text-muted">
                          Prix :{" "}
                          <span className="font-medium text-heading">
                            {formatPrice(plan.price, plan.currency)}
                          </span>
                        </p>
                        <p className="text-sm text-muted">
                          Facturation : {billingIntervalLabel(plan.billingInterval)} · Slug :{" "}
                          {plan.slug}
                        </p>
                        {plan.features.length ? (
                          <ul className="mt-3 list-inside list-disc text-sm text-secondary-text">
                            {plan.features.slice(0, 4).map((f) => (
                              <li key={f}>{f}</li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                      <Button variant="outline" onClick={() => startEdit(plan)}>
                        <Pencil className="h-4 w-4" />
                        Modifier
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block text-sm">
                          <span className="mb-1 block font-medium text-secondary-text">
                            Nom du plan
                          </span>
                          <Input
                            value={edit.name}
                            onChange={(e) => setEdit({ ...edit, name: e.target.value })}
                          />
                        </label>
                        <label className="block text-sm">
                          <span className="mb-1 block font-medium text-secondary-text">
                            Slug
                          </span>
                          <Input
                            value={edit.slug}
                            onChange={(e) => setEdit({ ...edit, slug: e.target.value })}
                          />
                        </label>
                        <label className="block text-sm">
                          <span className="mb-1 block font-medium text-secondary-text">
                            Prix
                          </span>
                          <Input
                            type="number"
                            min={0}
                            step="1"
                            value={edit.price}
                            onChange={(e) => setEdit({ ...edit, price: e.target.value })}
                          />
                        </label>
                        <label className="block text-sm">
                          <span className="mb-1 block font-medium text-secondary-text">
                            Devise ({currencyDisplay(edit.currency)})
                          </span>
                          <select
                            className="flex h-10 w-full rounded-token border border-line bg-card px-3 text-sm"
                            value={edit.currency}
                            onChange={(e) => setEdit({ ...edit, currency: e.target.value })}
                          >
                            <option value="MAD">MAD</option>
                            <option value="EUR">EUR</option>
                            <option value="USD">USD</option>
                          </select>
                        </label>
                        <label className="block text-sm">
                          <span className="mb-1 block font-medium text-secondary-text">
                            Intervalle de facturation
                          </span>
                          <select
                            className="flex h-10 w-full rounded-token border border-line bg-card px-3 text-sm"
                            value={edit.billingInterval}
                            onChange={(e) => setEdit({ ...edit, billingInterval: e.target.value })}
                          >
                            <option value="month">Mensuel</option>
                            <option value="year">Annuel</option>
                          </select>
                        </label>
                        <label className="block text-sm">
                          <span className="mb-1 block font-medium text-secondary-text">
                            Ordre d&apos;affichage
                          </span>
                          <Input
                            type="number"
                            value={edit.displayOrder}
                            onChange={(e) => setEdit({ ...edit, displayOrder: e.target.value })}
                          />
                        </label>
                      </div>

                      <label className="block text-sm">
                        <span className="mb-1 block font-medium text-secondary-text">
                          Accroche
                        </span>
                        <Input
                          value={edit.tagline}
                          onChange={(e) => setEdit({ ...edit, tagline: e.target.value })}
                        />
                      </label>

                      <label className="block text-sm">
                        <span className="mb-1 block font-medium text-secondary-text">
                          Description
                        </span>
                        <textarea
                          className="min-h-[72px] w-full rounded-token border border-line bg-card px-3 py-2 text-sm"
                          value={edit.description}
                          onChange={(e) => setEdit({ ...edit, description: e.target.value })}
                        />
                      </label>

                      <label className="block text-sm">
                        <span className="mb-1 block font-medium text-secondary-text">
                          Fonctionnalités (une par ligne)
                        </span>
                        <textarea
                          className="min-h-[120px] w-full rounded-token border border-line bg-card px-3 py-2 text-sm"
                          value={edit.featuresText}
                          onChange={(e) => setEdit({ ...edit, featuresText: e.target.value })}
                        />
                      </label>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <label className="text-sm">
                          Produits max (vide = illimité)
                          <Input value={edit.maxProducts} onChange={(e) => setEdit({ ...edit, maxProducts: e.target.value })} />
                        </label>
                        <label className="text-sm">
                          Catégories max
                          <Input value={edit.maxCategories} onChange={(e) => setEdit({ ...edit, maxCategories: e.target.value })} />
                        </label>
                        <label className="text-sm">
                          Comptes équipe
                          <Input value={edit.staffAccounts} onChange={(e) => setEdit({ ...edit, staffAccounts: e.target.value })} />
                        </label>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2">
                        {[
                          ["whatsappOrdering", "Commandes WhatsApp"],
                          ["analytics", "Analytics"],
                          ["customBranding", "Branding personnalisé"],
                          ["customerDb", "Base clients"],
                        ].map(([key, label]) => (
                          <label key={key} className="flex items-center gap-2 text-sm text-secondary-text">
                            <input
                              type="checkbox"
                              checked={Boolean(edit[key as keyof EditState])}
                              onChange={(e) => setEdit({ ...edit, [key]: e.target.checked })}
                              className="h-4 w-4 rounded border-line-hover"
                            />
                            {label}
                          </label>
                        ))}
                      </div>

                      <label className="block text-sm">
                        <span className="mb-1 block font-medium text-secondary-text">
                          ID prix prestataire (Stripe, optionnel)
                        </span>
                        <Input
                          placeholder="price_..."
                          value={edit.paymentProviderPriceId}
                          onChange={(e) =>
                            setEdit({ ...edit, paymentProviderPriceId: e.target.value })
                          }
                        />
                      </label>

                      <label className="flex items-center gap-2 text-sm text-secondary-text">
                        <input
                          type="checkbox"
                          checked={edit.isActive}
                          onChange={(e) => setEdit({ ...edit, isActive: e.target.checked })}
                          className="h-4 w-4 rounded border-line-hover"
                        />
                        Plan actif (visible publiquement)
                      </label>

                      {error ? (
                        <p className="rounded-token border border-danger/30 bg-danger-bg px-3 py-2 text-sm text-danger">
                          {error}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap gap-2">
                        <Button loading={saving} onClick={() => void save()}>
                          <Save className="h-4 w-4" />
                          Enregistrer
                        </Button>
                        <Button variant="outline" disabled={saving} onClick={cancelEdit}>
                          <X className="h-4 w-4" />
                          Annuler
                        </Button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <Section title="Historique des modifications">
          {history.length === 0 ? (
            <p className="text-sm text-muted">Aucune modification pour le moment.</p>
          ) : (
            <ul className="space-y-3">
              {history.map((row) => (
                <li
                  key={row.id}
                  className="flex items-start gap-3 border-b border-divider pb-3 text-sm last:border-0"
                >
                  <History className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                  <div>
                    <p className="font-medium text-heading">
                      {row.plan.name} ·{" "}
                      {row.oldPriceMinor != null && row.newPriceMinor != null
                        ? `${formatPrice(row.oldPriceMinor / 100)} → ${formatPrice(row.newPriceMinor / 100)}`
                        : "Mise à jour"}
                    </p>
                    <p className="text-xs text-muted">
                      {new Date(row.createdAt).toLocaleString("fr-FR")}
                      {row.adminUserId ? ` · admin ${row.adminUserId.slice(0, 8)}…` : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </main>
    </div>
  );
}
