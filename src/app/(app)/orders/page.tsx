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
import { useT } from "@/components/content/content-provider";
import { formatCurrency } from "@/lib/utils";
import { ORDER_STATUS, orderStatus, parseExtras, relativeTime, summarizeItems } from "@/lib/orders";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { OrderRecord } from "@/types";
import { UpgradeGate } from "@/components/billing/upgrade-gate";

const ORDER_TAB_KEYS = [
  { value: "ALL", key: "orders.tabs.all" },
  { value: "NEW", key: "orders.tabs.new" },
  { value: "PREPARING", key: "orders.tabs.preparing" },
  { value: "COMPLETED", key: "orders.tabs.completed" },
  { value: "CANCELLED", key: "orders.tabs.cancelled" },
] as const;

const STATUS_LABEL_KEYS: Record<string, string> = {
  NEW: "orders.new",
  PREPARING: "orders.preparing",
  READY: "orders.ready",
  COMPLETED: "orders.completed",
  CANCELLED: "orders.cancelled",
};

const NEXT_STATUS_KEYS: Record<string, { value: string; key: string }[]> = {
  NEW: [
    { value: "PREPARING", key: "orders.actions.markPreparing" },
    { value: "CANCELLED", key: "orders.actions.cancel" },
  ],
  PREPARING: [
    { value: "READY", key: "orders.actions.markReady" },
    { value: "CANCELLED", key: "orders.actions.cancel" },
  ],
  READY: [
    { value: "COMPLETED", key: "orders.actions.markCompleted" },
    { value: "CANCELLED", key: "orders.actions.cancel" },
  ],
  COMPLETED: [{ value: "NEW", key: "orders.actions.reopen" }],
  CANCELLED: [{ value: "NEW", key: "orders.actions.reopen" }],
};

const dateTimeFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

export default function OrdersPage() {
  const t = useT();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [status, setStatus] = useState("ALL");
  const [selected, setSelected] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [restaurantName, setRestaurantName] = useState("");
  const [locked, setLocked] = useState(false);

  const statusLabel = useCallback(
    (value: string) => t(STATUS_LABEL_KEYS[value] ?? "orders.new"),
    [t],
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [ordersRes, meRes] = await Promise.all([
        fetch("/api/orders?status=ALL"),
        fetch("/api/auth/me"),
      ]);
      if (ordersRes.status === 403) {
        setLocked(true);
        return;
      }
      if (!ordersRes.ok) throw new Error(t("orders.loadFailed"));
      const data = await ordersRes.json();
      setOrders(data.orders ?? []);
      if (meRes.ok) {
        const me = await meRes.json();
        setRestaurantName(me.restaurant?.name ?? "");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.loadFailed"));
    } finally {
      setLoading(false);
    }
  }, [t]);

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
      if (!res.ok) throw new Error(data.error || t("orders.updateFailed"));
      setOrders((current) => current.map((o) => (o.id === order.id ? { ...o, status: next } : o)));
      setSelected((current) => (current ? { ...current, status: next } : current));
      toast.success(t("orders.statusUpdated", { status: statusLabel(next).toLowerCase() }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("orders.updateFailed"));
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
        title={t("orders.title")}
        subtitle={t("orders.description")}
        actions={
          locked ? null : (
          <>
            <Button variant="outline" onClick={() => void load()} loading={loading}>
              <RefreshCw className="h-4 w-4" />
              {t("buttons.refresh")}
            </Button>
            <a
              href="/api/export?type=orders"
              download
              className="inline-flex h-10 items-center gap-2 rounded-token border border-line bg-card px-4 text-sm font-medium text-secondary-text hover:bg-card-hover"
            >
              {t("buttons.exportCsv")}
            </a>
          </>
          )
        }
      />

      {locked ? (
        <UpgradeGate
          title={t("orders.title")}
          description="Disponible sur Pro. Passez à un plan supérieur pour gérer les commandes."
          requiredPlan="Pro"
        />
      ) : (
      <>

      <Tabs
        value={status}
        onChange={setStatus}
        tabs={ORDER_TAB_KEYS.map((tab) => ({ value: tab.value, label: t(tab.key), count: counts[tab.value] ?? 0 }))}
      />

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 rounded-card" />
          ))}
        </div>
      ) : !visible.length ? (
        <EmptyState
          icon={Receipt}
          title={t("orders.empty.title")}
          description={t("orders.empty.altDescription")}
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-card border border-line bg-card md:block">
            <table className="w-full text-sm">
              <thead className="bg-surface text-start text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">{t("orders.column.order")}</th>
                  <th className="px-4 py-3 font-medium">{t("orders.customer")}</th>
                  <th className="px-4 py-3 font-medium">{t("orders.column.items")}</th>
                  <th className="px-4 py-3 font-medium">{t("orders.table")}</th>
                  <th className="px-4 py-3 font-medium">{t("orders.total")}</th>
                  <th className="px-4 py-3 font-medium">{t("orders.column.time")}</th>
                  <th className="px-4 py-3 font-medium">{t("orders.status")}</th>
                  <th className="px-4 py-3 text-end font-medium">{t("orders.column.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider">
                {visible.map((order) => {
                  const badge = orderStatus(order.status);
                  const link = whatsappLink(order);
                  return (
                    <tr key={order.id} className="hover:bg-card-hover">
                      <td className="px-4 py-3 font-semibold text-heading">
                        #{order.orderNumber.replace(/^MF-/, "")}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-heading">
                          {order.customerName || t("general.customer")}
                        </p>
                        <p className="text-xs text-muted">{order.customerPhone || "—"}</p>
                      </td>
                      <td className="max-w-[240px] px-4 py-3">
                        <p className="truncate text-secondary-text">{summarizeItems(order.items)}</p>
                      </td>
                      <td className="px-4 py-3 text-secondary-text">{order.tableNumber || "—"}</td>
                      <td className="px-4 py-3 font-semibold text-heading">
                        {formatCurrency(order.total, order.currency)}
                      </td>
                      <td className="px-4 py-3 text-muted">{relativeTime(order.createdAt, t)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-lg px-2 py-1 text-xs font-medium ${badge.badge}`}>
                          {statusLabel(order.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {link ? (
                            <a
                              href={link}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={t("orders.contactWhatsapp")}
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-success-bg text-success hover:bg-success-bg"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </a>
                          ) : null}
                          <Button size="sm" variant="outline" onClick={() => setSelected(order)}>
                            {t("buttons.details")}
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
                    className="w-full rounded-card border border-line bg-card p-4 text-start"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-heading">
                        #{order.orderNumber.replace(/^MF-/, "")}
                      </span>
                      <span className={`rounded-lg px-2 py-1 text-xs font-medium ${badge.badge}`}>
                        {statusLabel(order.status)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-secondary-text">
                      {order.tableNumber
                        ? t("general.tableWithNumber", { number: order.tableNumber })
                        : order.customerName || t("general.customer")}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted">{summarizeItems(order.items)}</p>
                    <div className="mt-2 flex items-center justify-between text-sm">
                      <span className="font-semibold text-heading">
                        {formatCurrency(order.total, order.currency)}
                      </span>
                      <span className="text-xs text-muted">{relativeTime(order.createdAt, t)}</span>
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
        title={
          selected
            ? t("orders.modalTitle", { number: selected.orderNumber.replace(/^MF-/, "") })
            : ""
        }
        description={selected ? dateTimeFormatter.format(new Date(selected.createdAt)) : undefined}
      >
        {selected ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className={`rounded-lg px-2 py-1 text-xs font-medium ${orderStatus(selected.status).badge}`}>
                {statusLabel(selected.status)}
              </span>
              {selected.customerPhone ? (
                <a
                  href={whatsappLink(selected) ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-success hover:underline"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t("orders.contactWhatsapp")}
                </a>
              ) : null}
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-token bg-surface p-4 text-sm">
              <div>
                <dt className="text-xs text-muted">{t("orders.customer")}</dt>
                <dd className="font-medium text-heading">{selected.customerName || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">{t("orders.phone")}</dt>
                <dd className="font-medium text-heading">{selected.customerPhone || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">{t("orders.table")}</dt>
                <dd className="font-medium text-heading">{selected.tableNumber || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">{t("orders.column.items")}</dt>
                <dd className="font-medium text-heading">{selected.items.length}</dd>
              </div>
              {selected.notes ? (
                <div className="col-span-2">
                  <dt className="text-xs text-muted">{t("orders.note")}</dt>
                  <dd className="text-secondary-text">{selected.notes}</dd>
                </div>
              ) : null}
            </dl>

            <ul className="divide-y divide-divider">
              {selected.items.map((item) => {
                const itemExtras = parseExtras(item.extras);
                return (
                  <li key={item.id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                    <div className="min-w-0">
                      <span className="text-secondary-text">
                        {item.quantity} × {item.productName}
                      </span>
                      {itemExtras.length ? (
                        <p className="text-xs text-muted">
                          + {itemExtras.map((extra) => extra.name).join(", ")}
                        </p>
                      ) : null}
                      {item.notes ? <p className="text-xs italic text-muted">{item.notes}</p> : null}
                    </div>
                    <span className="shrink-0 font-medium text-heading">
                      {formatCurrency(item.lineTotal, selected.currency)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center justify-between border-t border-divider pt-3">
              <span className="text-sm text-muted">{t("orders.subtotal")}</span>
              <span className="text-sm text-secondary-text">
                {formatCurrency(selected.subtotal, selected.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-heading">{t("orders.total")}</span>
              <span className="text-lg font-bold text-primary">
                {formatCurrency(selected.total, selected.currency)}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-divider pt-4">
              {(NEXT_STATUS_KEYS[selected.status] ?? []).map((action) => (
                <Button
                  key={action.value}
                  variant={action.value === "CANCELLED" ? "outline" : "default"}
                  loading={updating}
                  onClick={() => void updateStatus(selected, action.value)}
                >
                  {t(action.key)}
                </Button>
              ))}
            </div>

            <p className="text-xs text-muted">
              {t("orders.availableStatuses")} :{" "}
              {Object.keys(ORDER_STATUS)
                .map((key) => statusLabel(key))
                .join(" · ")}
            </p>
          </div>
        ) : null}
      </Modal>
      </>
      )}
    </div>
  );
}
