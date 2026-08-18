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
import { useT } from "@/components/content/content-provider";
import { formatCurrency } from "@/lib/utils";
import { orderStatus, summarizeItems } from "@/lib/orders";
import type { CustomerRecord, OrderRecord } from "@/types";
import { UpgradeGate } from "@/components/billing/upgrade-gate";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" });

const STATUS_LABEL_KEYS: Record<string, string> = {
  NEW: "orders.new",
  PREPARING: "orders.preparing",
  READY: "orders.ready",
  COMPLETED: "orders.completed",
  CANCELLED: "orders.cancelled",
};

type CustomerDetail = {
  customer: CustomerRecord & { orders: OrderRecord[] };
  favoriteProducts: { name: string; qty: number }[];
};

export default function CustomersPage() {
  const t = useT();
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<CustomerDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [currency, setCurrency] = useState("DH");
  const [locked, setLocked] = useState(false);

  const statusLabel = (value: string) => t(STATUS_LABEL_KEYS[value] ?? "orders.new");

  const load = useCallback(async () => {
    try {
      const [customersRes, meRes] = await Promise.all([fetch("/api/customers"), fetch("/api/auth/me")]);
      if (customersRes.status === 403) {
        setLocked(true);
        return;
      }
      if (!customersRes.ok) throw new Error(t("errors.loadFailed"));
      setCustomers((await customersRes.json()).customers ?? []);
      if (meRes.ok) setCurrency((await meRes.json()).restaurant?.currency ?? "DH");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.generic"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  async function openDetail(id: string) {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/customers?id=${id}`);
      if (!res.ok) throw new Error(t("customers.notFoundError"));
      setDetail((await res.json()) as CustomerDetail);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.generic"));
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
        title={t("customers.title")}
        subtitle={
          customers.length
            ? t("customers.summary", {
                count: customers.length,
                revenue: formatCurrency(totalSpent, currency),
              })
            : t("customers.description")
        }
        actions={
          locked ? null : (
          <a
            href="/api/export?type=customers"
            download
            className="inline-flex h-10 items-center gap-2 rounded-token border border-line bg-card px-4 text-sm font-medium text-secondary-text hover:bg-card-hover"
          >
            {t("buttons.exportCsv")}
          </a>
          )
        }
      />

      {locked ? (
        <UpgradeGate
          title={t("customers.title")}
          description="Disponible sur Pro. Passez à un plan supérieur pour gérer vos clients."
          requiredPlan="Pro"
        />
      ) : (
      <>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("customers.searchPlaceholder")}
          aria-label={t("customers.searchPlaceholder")}
          inputClassName="pl-9"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-16 rounded-card" />
          ))}
        </div>
      ) : !filtered.length ? (
        <EmptyState
          icon={Users}
          title={query ? t("customers.notFound.title") : t("customers.empty.title")}
          description={
            query ? t("customers.notFound.description") : t("customers.empty.altDescription")
          }
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-card border border-line bg-card md:block">
            <table className="w-full text-sm">
              <thead className="bg-surface text-start text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">{t("customers.column.customer")}</th>
                  <th className="px-4 py-3 font-medium">{t("customers.phone")}</th>
                  <th className="px-4 py-3 font-medium">{t("customers.orders")}</th>
                  <th className="px-4 py-3 font-medium">{t("customers.totalSpent")}</th>
                  <th className="px-4 py-3 font-medium">{t("customers.lastOrder")}</th>
                  <th className="px-4 py-3 text-end font-medium">{t("customers.column.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider">
                {filtered.map((customer) => (
                  <tr key={customer.id} className="hover:bg-card-hover">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={customer.name} className="h-9 w-9" />
                        <span className="font-medium text-heading">{customer.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-secondary-text">{customer.phone || "—"}</td>
                    <td className="px-4 py-3 text-secondary-text">{customer.totalOrders}</td>
                    <td className="px-4 py-3 font-semibold text-heading">
                      {formatCurrency(customer.totalSpent, currency)}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {customer.lastOrderAt ? dateFormatter.format(new Date(customer.lastOrderAt)) : "—"}
                    </td>
                    <td className="px-4 py-3 text-end">
                      <Button size="sm" variant="outline" onClick={() => void openDetail(customer.id)}>
                        {t("buttons.details")}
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
                  className="flex w-full items-center gap-3 rounded-card border border-line bg-card p-4 text-start"
                >
                  <Avatar name={customer.name} className="h-10 w-10" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-heading">{customer.name}</p>
                    <p className="text-xs text-muted">
                      {t("customers.ordersCount", { count: customer.totalOrders })} ·{" "}
                      {customer.phone || t("customers.noPhone")}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-heading">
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
        title={detail?.customer.name ?? t("general.loading")}
        description={detail?.customer.phone ?? undefined}
        className="sm:max-w-xl"
      >
        {detailLoading && !detail ? (
          <div className="space-y-3">
            <Skeleton className="h-20 rounded-token" />
            <Skeleton className="h-32 rounded-token" />
          </div>
        ) : detail ? (
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <Stat label={t("customers.orders")} value={String(detail.customer.totalOrders)} />
              <Stat label={t("customers.totalSpent")} value={formatCurrency(detail.customer.totalSpent, currency)} />
              <Stat
                label={t("customers.since")}
                value={dateFormatter.format(new Date(detail.customer.createdAt))}
              />
            </div>

            {detail.favoriteProducts.length ? (
              <div>
                <h3 className="text-sm font-semibold text-heading">{t("customers.favoriteProducts")}</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {detail.favoriteProducts.map((product) => (
                    <span
                      key={product.name}
                      className="rounded-full bg-danger-bg px-3 py-1 text-xs font-medium text-primary"
                    >
                      {product.name} · {product.qty}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <div>
              <h3 className="text-sm font-semibold text-heading">{t("customers.history")}</h3>
              <ul className="mt-2 divide-y divide-divider">
                {detail.customer.orders.map((order) => {
                  const badge = orderStatus(order.status);
                  return (
                    <li key={order.id} className="py-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-heading">
                          #{order.orderNumber.replace(/^MF-/, "")}
                        </span>
                        <span className={`rounded-lg px-2 py-0.5 text-xs font-medium ${badge.badge}`}>
                          {statusLabel(order.status)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted">{summarizeItems(order.items)}</p>
                      <div className="mt-1 flex items-center justify-between text-xs text-muted">
                        <span>{dateFormatter.format(new Date(order.createdAt))}</span>
                        <span className="font-semibold text-heading">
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
      </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-token bg-surface p-3 text-center">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-0.5 text-sm font-bold text-heading">{value}</p>
    </div>
  );
}
