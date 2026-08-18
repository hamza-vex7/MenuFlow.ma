"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS = ["ACTIVE", "TRIALING", "PAST_DUE", "CANCELLED", "EXPIRED", "UNPAID", "INCOMPLETE"];

type Row = {
  id: string;
  restaurant: { id: string; name: string; slug: string };
  plan: string;
  planName: string;
  status: string;
  priceLabel: string;
  provider: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
};

export default function AdminSubscriptionsPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [status, setStatus] = useState("");
  const [reason, setReason] = useState("");
  const [selected, setSelected] = useState<Row | null>(null);
  const [planKey, setPlanKey] = useState("PRO");

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/subscriptions${status ? `?status=${status}` : ""}`);
    if (res.status === 403) return;
    const data = await res.json();
    setRows(data.subscriptions ?? []);
  }, [status]);

  useEffect(() => {
    void load();
  }, [load]);

  async function act(action: string, extra?: Record<string, unknown>) {
    if (!selected) return;
    if (reason.trim().length < 3) {
      toast.error("Une raison d'au moins 3 caractères est requise.");
      return;
    }
    const res = await fetch("/api/admin/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ restaurantId: selected.restaurant.id, action, reason, planKey, ...extra }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Action impossible");
      return;
    }
    toast.success("Action enregistrée dans le journal d'audit.");
    setSelected(null);
    setReason("");
    await load();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Abonnements</h1>
          <p className="text-sm text-muted">Restaurants, plans, statuts et actions support.</p>
        </div>
        <Link href="/admin/plans" className="text-sm font-medium text-primary hover:underline">
          Gérer les plans
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStatus("")}
          className={`rounded-full px-3 py-1 text-xs font-medium ${!status ? "bg-slate-900 text-white" : "bg-slate-100"}`}
        >
          Tous
        </button>
        {STATUS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setStatus(value)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${status === value ? "bg-slate-900 text-white" : "bg-slate-100"}`}
          >
            {value}
          </button>
        ))}
      </div>

      <Section title="Restaurants">
        {!rows ? (
          <Skeleton className="h-48" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-start text-sm">
              <thead className="text-xs uppercase text-muted">
                <tr>
                  <th className="pb-2">Restaurant</th>
                  <th className="pb-2">Plan</th>
                  <th className="pb-2">Statut</th>
                  <th className="pb-2">Prix</th>
                  <th className="pb-2">Prochaine échéance</th>
                  <th className="pb-2">Prestataire</th>
                  <th className="pb-2">Créé</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider">
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className={`cursor-pointer ${selected?.id === row.id ? "bg-slate-50" : ""}`}
                    onClick={() => setSelected(row)}
                  >
                    <td className="py-2 font-medium">{row.restaurant.name}</td>
                    <td className="py-2">{row.planName}</td>
                    <td className="py-2">{row.status}</td>
                    <td className="py-2">{row.priceLabel}</td>
                    <td className="py-2">
                      {row.currentPeriodEnd ? new Date(row.currentPeriodEnd).toLocaleDateString("fr-FR") : "—"}
                    </td>
                    <td className="py-2">{row.provider}</td>
                    <td className="py-2">{new Date(row.createdAt).toLocaleDateString("fr-FR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      {selected ? (
        <Section title={`Action support — ${selected.restaurant.name}`}>
          <p className="text-sm text-muted">
            Toute action manuelle est journalisée. Une raison est obligatoire.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              Plan
              <select
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
                value={planKey}
                onChange={(e) => setPlanKey(e.target.value)}
              >
                <option value="FREE">Free</option>
                <option value="PRO">Pro</option>
                <option value="BUSINESS">Business</option>
              </select>
            </label>
            <label className="text-sm sm:col-span-2">
              Raison
              <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Support client, geste commercial…" />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => void act("assign")}>Assigner le plan</Button>
            <Button size="sm" variant="outline" onClick={() => void act("extend", { extendDays: 30 })}>
              Prolonger 30 jours
            </Button>
            <Button size="sm" variant="outline" onClick={() => void act("trial")}>
              Accorder un essai
            </Button>
            <Button size="sm" variant="outline" onClick={() => void act("cancel")}>
              Annuler en fin de période
            </Button>
            <Button size="sm" variant="danger" onClick={() => void act("cancel", { immediate: true })}>
              Annuler immédiatement
            </Button>
            <Button size="sm" variant="secondary" onClick={() => void act("reactivate")}>
              Réactiver
            </Button>
          </div>
        </Section>
      ) : null}
    </div>
  );
}
