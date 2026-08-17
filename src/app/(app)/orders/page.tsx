"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MessageCircle, Receipt, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/utils";
import { ORDER_STATUS, ORDER_TABS, orderStatus, parseExtras, relativeTime, summarizeItems } from "@/lib/orders";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { OrderRecord } from "@/types";

const NEXT_STATUS: Record<string, { value: string; label: string }[]> = {
  NEW: [
    { value: "PREPARING", label: "Marquer en préparation" },
    { value: "CANCELLED", label: "Annuler" },
  ],
  PREPARING: [
    { value: "READY", label: "Marquer prête" },
    { value: "CANCELLED", label: "Annuler" },
  ],
  READY: [
    { value: "COMPLETED", label: "Marquer terminée" },
    { value: "CANCELLED", label: "Annuler" },
  ],
  COMPLETED: [{ value: "NEW", label: "Rouvrir la commande" }],
  CANCELLED: [{ value: "NEW", label: "Rouvrir la commande" }],
};

const dateTimeFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [status, setStatus] = useState("ALL");
  const [selected, setSelected] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [restaurantName, setRestaurantName] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [ordersRes, meRes] = await Promise.all([
        fetch("/api/orders?status=ALL"),
        fetch("/api/auth/me"),
      ]);
      if (!ordersRes.ok) throw new Error("Impossible de charger les commandes.");
      const data = await ordersRes.json();
      setOrders(data.orders ?? []);
      if (meRes.ok) {
        const me = await meRes.json();
        setRestaurantName(me.restaurant?.name ?? "");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Chargement impossible.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: orders.length };
    for (const order of orders) map[order.status] = (map[order.status] ?? 0) + 1;
    return map;
  }, [orders]);

  const visible = useMemo(
    () => (status === "ALL" ? orders : orders.filter((order) => order.status === status)),
    [orders, status],
  );

  async function updateStatus(order: OrderRecord, next: string) {
    setUpdating(true);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Mise à jour impossible.");
      setOrders((current) => current.map((o) => (o.id === order.id ? { ...o, status: next } : o)));
      setSelected((current) => (current ? { ...current, status: next } : current));
      toast.success(`Commande ${orderStatus(next).label.toLowerCase()}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Mise à jour impossible.");
    } finally {
      setUpdating(false);
    }
  }

  function whatsappLink(order: OrderRecord) {
    if (!order.customerPhone) return null;
    return buildWhatsAppUrl({
      restaurantName,
      whatsappNumber: order.customerPhone,
      lines: order.items.map((item) => ({
        name: item.productName,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
        currency: order.currency,
        extras: parseExtras(item.extras).map((extra) => extra.name),
        note: item.notes,
      })),
      total: order.total,
      currency: order.currency,
      customerName: order.customerName,
      tableNumber: order.tableNumber,
      notes: order.notes,
    });
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Commandes"
        subtitle="Suivez les commandes reçues depuis votre menu digital."
        actions={
          <>
            <Button variant="outline" onClick={() => void load()} loading={loading}>
              <RefreshCw className="h-4 w-4" />
              Actualiser
            </Button>
            <a
              href="/api/export?type=orders"
              download
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              Exporter CSV
            </a>
          </>
        }
      />

      <Tabs
        value={status}
        onChange={setStatus}
        tabs={ORDER_TABS.map((tab) => ({ ...tab, count: counts[tab.value] ?? 0 }))}
      />

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 rounded-2xl" />
          ))}
        </div>
      ) : !visible.length ? (
        <EmptyState
          icon={Receipt}
          title="Aucune commande pour le moment."
          description="Dès qu'un client commande depuis votre menu, la commande apparaît ici."
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:block">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Commande</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Articles</th>
                  <th className="px-4 py-3 font-medium">Table</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Heure</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visible.map((order) => {
                  const badge = orderStatus(order.status);
                  const link = whatsappLink(order);
                  return (
                    <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        #{order.orderNumber.replace(/^MF-/, "")}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800 dark:text-slate-100">
                          {order.customerName || "Client"}
                        </p>
                        <p className="text-xs text-slate-400">{order.customerPhone || "—"}</p>
                      </td>
                      <td className="max-w-[240px] px-4 py-3">
                        <p className="truncate text-slate-600 dark:text-slate-300">{summarizeItems(order.items)}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{order.tableNumber || "—"}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        {formatCurrency(order.total, order.currency)}
                      </td>
                      <td className="px-4 py-3 text-slate-500">{relativeTime(order.createdAt)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-lg px-2 py-1 text-xs font-medium ${badge.badge}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {link ? (
                            <a
                              href={link}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Contacter sur WhatsApp"
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-950/40"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </a>
                          ) : null}
                          <Button size="sm" variant="outline" onClick={() => setSelected(order)}>
                            Détails
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {visible.map((order) => {
              const badge = orderStatus(order.status);
              return (
                <li key={order.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(order)}
                    className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-left dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        #{order.orderNumber.replace(/^MF-/, "")}
                      </span>
                      <span className={`rounded-lg px-2 py-1 text-xs font-medium ${badge.badge}`}>{badge.label}</span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                      {order.tableNumber ? `Table ${order.tableNumber}` : order.customerName || "Client"}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-400">{summarizeItems(order.items)}</p>
                    <div className="mt-2 flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {formatCurrency(order.total, order.currency)}
                      </span>
                      <span className="text-xs text-slate-400">{relativeTime(order.createdAt)}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `Commande #${selected.orderNumber.replace(/^MF-/, "")}` : ""}
        description={selected ? dateTimeFormatter.format(new Date(selected.createdAt)) : undefined}
      >
        {selected ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className={`rounded-lg px-2 py-1 text-xs font-medium ${orderStatus(selected.status).badge}`}>
                {orderStatus(selected.status).label}
              </span>
              {selected.customerPhone ? (
                <a
                  href={whatsappLink(selected) ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 hover:underline"
                >
                  <MessageCircle className="h-4 w-4" />
                  Contacter sur WhatsApp
                </a>
              ) : null}
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800/60">
              <div>
                <dt className="text-xs text-slate-400">Client</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">{selected.customerName || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Téléphone</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">{selected.customerPhone || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Table</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">{selected.tableNumber || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Articles</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">{selected.items.length}</dd>
              </div>
              {selected.notes ? (
                <div className="col-span-2">
                  <dt className="text-xs text-slate-400">Note</dt>
                  <dd className="text-slate-700 dark:text-slate-200">{selected.notes}</dd>
                </div>
              ) : null}
            </dl>

            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {selected.items.map((item) => {
                const itemExtras = parseExtras(item.extras);
                return (
                  <li key={item.id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                    <div className="min-w-0">
                      <span className="text-slate-700 dark:text-slate-200">
                        {item.quantity} × {item.productName}
                      </span>
                      {itemExtras.length ? (
                        <p className="text-xs text-slate-400">
                          + {itemExtras.map((extra) => extra.name).join(", ")}
                        </p>
                      ) : null}
                      {item.notes ? <p className="text-xs italic text-slate-400">{item.notes}</p> : null}
                    </div>
                    <span className="shrink-0 font-medium text-slate-900 dark:text-white">
                      {formatCurrency(item.lineTotal, selected.currency)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
              <span className="text-sm text-slate-500">Sous-total</span>
              <span className="text-sm text-slate-700 dark:text-slate-200">
                {formatCurrency(selected.subtotal, selected.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 dark:text-white">Total</span>
              <span className="text-lg font-bold text-[#E53935]">
                {formatCurrency(selected.total, selected.currency)}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              {(NEXT_STATUS[selected.status] ?? []).map((action) => (
                <Button
                  key={action.value}
                  variant={action.value === "CANCELLED" ? "outline" : "default"}
                  loading={updating}
                  onClick={() => void updateStatus(selected, action.value)}
                >
                  {action.label}
                </Button>
              ))}
            </div>

            <p className="text-xs text-slate-400">
              Statuts disponibles : {Object.values(ORDER_STATUS).map((s) => s.label).join(" · ")}
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
