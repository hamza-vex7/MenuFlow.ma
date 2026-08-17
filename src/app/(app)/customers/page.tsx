"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import { orderStatus, summarizeItems } from "@/lib/orders";
import type { CustomerRecord, OrderRecord } from "@/types";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" });

type CustomerDetail = {
  customer: CustomerRecord & { orders: OrderRecord[] };
  favoriteProducts: { name: string; qty: number }[];
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<CustomerDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [currency, setCurrency] = useState("DH");

  const load = useCallback(async () => {
    try {
      const [customersRes, meRes] = await Promise.all([fetch("/api/customers"), fetch("/api/auth/me")]);
      if (!customersRes.ok) throw new Error("Chargement impossible.");
      setCustomers((await customersRes.json()).customers ?? []);
      if (meRes.ok) setCurrency((await meRes.json()).restaurant?.currency ?? "DH");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function openDetail(id: string) {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/customers?id=${id}`);
      if (!res.ok) throw new Error("Client introuvable.");
      setDetail((await res.json()) as CustomerDetail);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
    } finally {
      setDetailLoading(false);
    }
  }

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return customers;
    return customers.filter((customer) =>
      `${customer.name} ${customer.phone ?? ""}`.toLowerCase().includes(needle),
    );
  }, [customers, query]);

  const totalSpent = customers.reduce((sum, customer) => sum + customer.totalSpent, 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Clients"
        subtitle={
          customers.length
            ? `${customers.length} clients · ${formatCurrency(totalSpent, currency)} de chiffre d'affaires`
            : "Vos clients apparaissent dès la première commande."
        }
        actions={
          <a
            href="/api/export?type=customers"
            download
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            Exporter CSV
          </a>
        }
      />

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un client..."
          aria-label="Rechercher un client"
          inputClassName="pl-9"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-16 rounded-2xl" />
          ))}
        </div>
      ) : !filtered.length ? (
        <EmptyState
          icon={Users}
          title={query ? "Aucun client trouvé" : "Aucun client pour le moment"}
          description={
            query
              ? "Essayez un autre nom ou numéro de téléphone."
              : "Chaque commande passée depuis votre menu crée automatiquement une fiche client."
          }
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:block">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Téléphone</th>
                  <th className="px-4 py-3 font-medium">Commandes</th>
                  <th className="px-4 py-3 font-medium">Total dépensé</th>
                  <th className="px-4 py-3 font-medium">Dernière commande</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={customer.name} className="h-9 w-9" />
                        <span className="font-medium text-slate-900 dark:text-white">{customer.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{customer.phone || "—"}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{customer.totalOrders}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(customer.totalSpent, currency)}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {customer.lastOrderAt ? dateFormatter.format(new Date(customer.lastOrderAt)) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" variant="outline" onClick={() => void openDetail(customer.id)}>
                        Détails
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {filtered.map((customer) => (
              <li key={customer.id}>
                <button
                  type="button"
                  onClick={() => void openDetail(customer.id)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left dark:border-slate-800 dark:bg-slate-900"
                >
                  <Avatar name={customer.name} className="h-10 w-10" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900 dark:text-white">{customer.name}</p>
                    <p className="text-xs text-slate-400">
                      {customer.totalOrders} commandes · {customer.phone || "sans téléphone"}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-slate-900 dark:text-white">
                    {formatCurrency(customer.totalSpent, currency)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <Modal
        open={!!detail || detailLoading}
        onClose={() => setDetail(null)}
        title={detail?.customer.name ?? "Chargement..."}
        description={detail?.customer.phone ?? undefined}
        className="sm:max-w-xl"
      >
        {detailLoading && !detail ? (
          <div className="space-y-3">
            <Skeleton className="h-20 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
          </div>
        ) : detail ? (
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <Stat label="Commandes" value={String(detail.customer.totalOrders)} />
              <Stat label="Total dépensé" value={formatCurrency(detail.customer.totalSpent, currency)} />
              <Stat
                label="Client depuis"
                value={dateFormatter.format(new Date(detail.customer.createdAt))}
              />
            </div>

            {detail.favoriteProducts.length ? (
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Produits favoris</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {detail.favoriteProducts.map((product) => (
                    <span
                      key={product.name}
                      className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-[#E53935] dark:bg-red-950/40"
                    >
                      {product.name} · {product.qty}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Historique des commandes</h3>
              <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
                {detail.customer.orders.map((order) => {
                  const badge = orderStatus(order.status);
                  return (
                    <li key={order.id} className="py-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          #{order.orderNumber.replace(/^MF-/, "")}
                        </span>
                        <span className={`rounded-lg px-2 py-0.5 text-xs font-medium ${badge.badge}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{summarizeItems(order.items)}</p>
                      <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                        <span>{dateFormatter.format(new Date(order.createdAt))}</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {formatCurrency(order.total, order.currency)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/60">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}
