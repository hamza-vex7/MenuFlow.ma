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
              restaurantName: data?.restaurant.name || t("general.yourRestaurant"),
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
              className="inline-flex h-10 items-center gap-2 rounded-token bg-primary px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/40"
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
              changeLabel={t("dashboard.stats.periodLabel")}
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
            <section className="min-w-0 rounded-card border border-line bg-card p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:col-span-2">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-heading">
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

            <section className="min-w-0 rounded-card border border-line bg-card p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-heading">
                  {t("dashboard.topProducts.title")}
                </h2>
                <Link href="/analytics" className="text-sm font-medium text-primary hover:underline">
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
                          className="h-10 w-10 shrink-0 rounded-token object-cover"
                        />
                      ) : (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-token bg-surface text-muted">
                          <UtensilsCrossed className="h-4 w-4" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-heading">{product.name}</p>
                        <p className="text-xs text-muted">{t("dashboard.topProducts.ordersCount", { count: product.orders })}</p>
                      </div>
                      <span className="shrink-0 text-sm text-muted">
                        {t("dashboard.topProducts.viewsCount", { count: product.views })}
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
            <section className="flex min-w-0 flex-col rounded-card border border-line bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between gap-3 p-5 pb-3">
                <h2 className="text-base font-semibold text-heading">
                  {t("dashboard.recentOrders.title")}
                </h2>
              </div>

              {data.recentOrders.length ? (
                <>
                  <ul className="flex-1 divide-y divide-divider">
                    {data.recentOrders.slice(0, 4).map((order) => {
                      const status = orderStatus(order.status);
                      return (
                        <li key={order.id} className="flex items-center gap-3 px-5 py-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-token bg-surface text-muted">
                            <Receipt className="h-4 w-4" />
                          </span>
                          <span className="w-16 shrink-0 text-sm font-semibold text-heading">
                            #{order.orderNumber.replace(/^MF-/, "")}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-heading">
                              {order.tableNumber
                                ? t("general.tableWithNumber", { number: order.tableNumber })
                                : order.customerName || t("general.customer")}
                            </p>
                            <p className="truncate text-xs text-muted">{summarizeItems(order.items)}</p>
                          </div>
                          <div className="hidden shrink-0 text-end sm:block">
                            <p className="text-sm font-semibold text-heading">
                              {formatCurrency(order.total, order.currency)}
                            </p>
                            <p className="text-xs text-muted">{relativeTime(order.createdAt, t)}</p>
                          </div>
                          <span className={`shrink-0 rounded-lg px-2 py-1 text-xs font-medium ${status.badge}`}>
                            {status.label}
                          </span>
                          {order.whatsappUrl ? (
                            <a
                              href={order.whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={t("dashboard.whatsappContact", { orderNumber: order.orderNumber })}
                              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-success-bg text-success hover:bg-success-bg sm:flex"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </a>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                  <div className="border-t border-divider p-3">
                    <Link
                      href="/orders"
                      className="flex items-center justify-center gap-1.5 rounded-token py-2 text-sm font-medium text-secondary-text hover:bg-card-hover"
                    >
                      {t("dashboard.recentOrders.viewAll")}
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

            <section className="min-w-0 rounded-card border border-line bg-card p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <h2 className="text-base font-semibold text-heading">
                {t("dashboard.subscription.title")}
              </h2>

              {data.subscription ? (
                <div className="mt-4 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-bold text-heading">
                        {data.subscription.planLabel}
                      </p>
                      <p className="mt-0.5 text-sm text-muted">
                        {data.subscription.priceLabel
                          ? `${data.subscription.priceLabel} · `
                          : ""}
                        {data.subscription.renewalDate
                          ? t("subscription.renewal", {
                              date: dateFormatter.format(new Date(data.subscription.renewalDate)),
                            })
                          : t("subscription.noRenewal")}
                      </p>
                    </div>
                    {data.subscription.daysRemaining !== null ? (
                      <span className="shrink-0 whitespace-nowrap text-xs text-muted">
                        {t("subscription.daysRemaining", { count: data.subscription.daysRemaining })}
                      </span>
                    ) : null}
                  </div>

                  <Progress value={data.subscription.usagePercent} label={t("subscription.usageLabel")} />
                  <p className="text-sm text-muted">{data.subscription.usageLabel}</p>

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
  const t = useT();
  return (
    <div className="space-y-5">
      <BrandLoader label={t("dashboard.loading")} className="py-4" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[122px] rounded-card" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <Skeleton className="h-[368px] rounded-card lg:col-span-2" />
        <Skeleton className="h-[368px] rounded-card" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-card" />
        <Skeleton className="h-64 rounded-card" />
      </div>
    </div>
  );
}
