"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  Eye,
  MessageCircle,
  Package,
  QrCode,
  Receipt,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { AreaChart } from "@/components/dashboard/charts";
import { BrandLoader } from "@/components/brand/brand-loader";
import { PageHeader } from "@/components/dashboard/page-header";
import { RangePicker } from "@/components/dashboard/range-picker";
import { StatsCard } from "@/components/dashboard/stats-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import { orderStatus, relativeTime, summarizeItems } from "@/lib/orders";
import { rangeComparisonLabel } from "@/lib/ranges";
import type { DashboardData } from "@/types";
import { useT } from "@/components/content/content-provider";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export default function DashboardPage() {
  const [range, setRange] = useState("7d");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const t = useT();

  useEffect(() => {
    const controller = new AbortController();

    void (async () => {
      try {
        const res = await fetch(`/api/analytics?view=dashboard&range=${range}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(t("errors.generic"));
        const payload = (await res.json()) as DashboardData;
        setData(payload);
        setLoading(false);
      } catch (error) {
        if (controller.signal.aborted) return;
        setLoading(false);
        toast.error(error instanceof Error ? error.message : t("errors.generic"));
      }
    })();

    return () => controller.abort();
  }, [range]);

  const comparison = rangeComparisonLabel(range);

  return (
    <div className="space-y-5">
      <PageHeader
        title={
          <span className="flex items-center gap-2">
            {t("dashboard.welcome.title", {
              restaurantName: data?.restaurant.name || "votre restaurant",
            })}{" "}
            <span aria-hidden>👋</span>
          </span>
        }
        subtitle={t("dashboard.welcome.description")}
        actions={
          <>
            <RangePicker value={range} onChange={setRange} />
            <a
              href="/api/export?type=orders"
              download
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#E53935] px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#c62828] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935]/40"
            >
              <Download className="h-4 w-4" />
              {t("buttons.export")}
            </a>
          </>
        }
      />

      {loading && !data ? (
        <DashboardSkeleton />
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard
              title={t("dashboard.stats.scans")}
              value={data.stats.scans.value}
              change={data.stats.scans.change}
              changeLabel={comparison}
              icon={QrCode}
              tone="red"
            />
            <StatsCard
              title={t("dashboard.stats.orders")}
              value={data.stats.orders.value}
              change={data.stats.orders.change}
              changeLabel={comparison}
              icon={MessageCircle}
              tone="green"
            />
            <StatsCard
              title={t("dashboard.stats.products")}
              value={data.stats.products.value}
              change={data.stats.products.change}
              changeSuffix=""
              changeLabel="sur la période"
              icon={Package}
              tone="amber"
            />
            <StatsCard
              title={t("dashboard.stats.views")}
              value={data.stats.menuViews.value}
              change={data.stats.menuViews.change}
              changeLabel={comparison}
              icon={Eye}
              tone="slate"
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  {t("dashboard.scans.title")}
                </h2>
                <RangePicker value={range} onChange={setRange} showDates={false} />
              </div>
              {data.chart.some((point) => point.value > 0) ? (
                <AreaChart data={data.chart} label={t("dashboard.stats.scans")} />
              ) : (
                <EmptyState
                  icon={QrCode}
                  title={t("empty.analytics.title")}
                  description={t("empty.analytics.description")}
                  className="border-0"
                />
              )}
            </section>

            <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  {t("dashboard.topProducts.title")}
                </h2>
                <Link href="/analytics" className="text-sm font-medium text-[#E53935] hover:underline">
                  {t("buttons.viewAll")}
                </Link>
              </div>

              {data.topProducts.length ? (
                <ul className="space-y-3.5">
                  {data.topProducts.map((product) => (
                    <li key={product.id} className="flex items-center gap-3">
                      {product.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-10 w-10 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                          <UtensilsCrossed className="h-4 w-4" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{product.name}</p>
                        <p className="text-xs text-slate-400">{product.orders} commandes</p>
                      </div>
                      <span className="shrink-0 text-sm text-slate-500 dark:text-slate-400">
                        {product.views} vues
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={UtensilsCrossed}
                  title={t("empty.products.title")}
                  description={t("empty.products.description")}
                  className="border-0"
                />
              )}
            </section>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-3 p-5 pb-3">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  {t("dashboard.recentOrders.title")}
                </h2>
              </div>

              {data.recentOrders.length ? (
                <>
                  <ul className="flex-1 divide-y divide-slate-100 dark:divide-slate-800">
                    {data.recentOrders.slice(0, 4).map((order) => {
                      const status = orderStatus(order.status);
                      return (
                        <li key={order.id} className="flex items-center gap-3 px-5 py-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                            <Receipt className="h-4 w-4" />
                          </span>
                          <span className="w-16 shrink-0 text-sm font-semibold text-slate-900 dark:text-white">
                            #{order.orderNumber.replace(/^MF-/, "")}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                              {order.tableNumber ? `Table ${order.tableNumber}` : order.customerName || "Client"}
                            </p>
                            <p className="truncate text-xs text-slate-400">{summarizeItems(order.items)}</p>
                          </div>
                          <div className="hidden shrink-0 text-right sm:block">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                              {formatCurrency(order.total, order.currency)}
                            </p>
                            <p className="text-xs text-slate-400">{relativeTime(order.createdAt)}</p>
                          </div>
                          <span className={`shrink-0 rounded-lg px-2 py-1 text-xs font-medium ${status.badge}`}>
                            {status.label}
                          </span>
                          {order.whatsappUrl ? (
                            <a
                              href={order.whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Contacter le client de la commande ${order.orderNumber} sur WhatsApp`}
                              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-100 sm:flex dark:bg-emerald-950/40"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </a>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                  <div className="border-t border-slate-100 p-3 dark:border-slate-800">
                    <Link
                      href="/orders"
                      className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      Voir toutes les commandes
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </>
              ) : (
                <div className="p-5 pt-0">
                  <EmptyState
                    icon={Receipt}
                    title={t("dashboard.orders.empty.title")}
                    description={t("dashboard.orders.empty.description")}
                    className="border-0"
                  />
                </div>
              )}
            </section>

            <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {t("dashboard.subscription.title")}
              </h2>

              {data.subscription ? (
                <div className="mt-4 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-bold text-slate-900 dark:text-white">
                        {data.subscription.planLabel}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                        {data.subscription.priceLabel
                          ? `${data.subscription.priceLabel} · `
                          : ""}
                        {data.subscription.renewalDate
                          ? `Renouvellement le ${dateFormatter.format(new Date(data.subscription.renewalDate))}`
                          : "Sans date de renouvellement"}
                      </p>
                    </div>
                    {data.subscription.daysRemaining !== null ? (
                      <span className="shrink-0 whitespace-nowrap text-xs text-slate-400">
                        {t("subscription.daysRemaining", { count: data.subscription.daysRemaining })}
                      </span>
                    ) : null}
                  </div>

                  <Progress value={data.subscription.usagePercent} label="Utilisation du plan" />
                  <p className="text-sm text-slate-500 dark:text-slate-400">{data.subscription.usageLabel}</p>

                  <Link href="/subscription" className="block">
                    <Button className="w-full">{t("buttons.manageSubscription")}</Button>
                  </Link>
                </div>
              ) : (
                <EmptyState
                  title={t("dashboard.subscription.empty.title")}
                  description={t("dashboard.subscription.empty.description")}
                  className="mt-4 border-0"
                />
              )}
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <BrandLoader label="Chargement de votre dashboard..." className="py-4" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[122px] rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <Skeleton className="h-[368px] rounded-2xl lg:col-span-2" />
        <Skeleton className="h-[368px] rounded-2xl" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}
