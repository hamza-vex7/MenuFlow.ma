"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Eye,
  MessageCircle,
  QrCode,
  ShoppingBag,
  TrendingUp,
  UtensilsCrossed,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { AreaChart, BarChart } from "@/components/dashboard/charts";
import { PageHeader } from "@/components/dashboard/page-header";
import { RangePicker } from "@/components/dashboard/range-picker";
import { StatsCard } from "@/components/dashboard/stats-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { useT } from "@/components/content/content-provider";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { rangeComparisonLabel } from "@/lib/ranges";
import { UpgradeGate } from "@/components/billing/upgrade-gate";
import type { AnalyticsData } from "@/types";

const TAB_KEYS = [
  { value: "overview", key: "analytics.tabs.overview" },
  { value: "scans", key: "analytics.tabs.scans" },
  { value: "orders", key: "analytics.tabs.orders" },
  { value: "products", key: "analytics.tabs.products" },
  { value: "customers", key: "analytics.tabs.customers" },
] as const;

export default function AnalyticsPage() {
  const t = useT();
  const [range, setRange] = useState("30d");
  const [tab, setTab] = useState("overview");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [currency, setCurrency] = useState("DH");
  const [locked, setLocked] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (value: string, signal?: AbortSignal) => {
    try {
      const [analyticsRes, meRes] = await Promise.all([
        fetch(`/api/analytics?view=analytics&range=${value}`, { signal }),
        fetch("/api/auth/me", { signal }),
      ]);
      if (analyticsRes.status === 403) {
        setLocked(true);
        setLoading(false);
        return;
      }
      if (!analyticsRes.ok) throw new Error(t("analytics.loadFailed"));
      setData((await analyticsRes.json()) as AnalyticsData);
      if (meRes.ok) setCurrency((await meRes.json()).restaurant?.currency ?? "DH");
      setLoading(false);
    } catch (error) {
      if (signal?.aborted) return;
      setLoading(false);
      toast.error(error instanceof Error ? error.message : t("errors.generic"));
    }
  }, [t]);

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      await load(range, controller.signal);
    })();
    return () => controller.abort();
  }, [load, range]);

  const comparison = rangeComparisonLabel(range);
  const hasScans = !!data?.scansChart.some((point) => point.value > 0);
  const hasOrders = !!data?.ordersChart.some((point) => point.value > 0);
  const hasCustomers = !!data?.customersChart.some((point) => point.value > 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("analytics.title")}
        subtitle={t("analytics.description")}
        actions={<RangePicker value={range} onChange={setRange} />}
      />

      {locked ? (
        <UpgradeGate
          title="Analytics"
          description="Disponible sur Pro. Passez à un plan supérieur pour voir vos statistiques avancées."
          requiredPlan="Pro"
        />
      ) : (
        <>

      <Tabs
        tabs={TAB_KEYS.map(({ value, key }) => ({ value, label: t(key) }))}
        value={tab}
        onChange={setTab}
      />

      {loading && !data ? (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[122px] rounded-card" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-card" />
        </div>
      ) : !data ? null : (
        <>
          {tab === "overview" ? (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatsCard
                  title={t("analytics.totalScans")}
                  value={data.metrics.scans.value}
                  change={data.metrics.scans.change}
                  changeLabel={comparison}
                  icon={QrCode}
                  tone="red"
                />
                <StatsCard
                  title={t("analytics.menuViews")}
                  value={data.metrics.menuViews.value}
                  change={data.metrics.menuViews.change}
                  changeLabel={comparison}
                  icon={Eye}
                  tone="slate"
                />
                <StatsCard
                  title={t("analytics.orders")}
                  value={data.metrics.orders.value}
                  change={data.metrics.orders.change}
                  changeLabel={comparison}
                  icon={MessageCircle}
                  tone="green"
                />
                <StatsCard
                  title={t("analytics.conversion")}
                  value={`${data.metrics.conversionRate.value}%`}
                  change={data.metrics.conversionRate.change}
                  changeSuffix={t("analytics.changePoints")}
                  changeLabel={comparison}
                  icon={TrendingUp}
                  tone="amber"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatsCard
                  title={t("analytics.uniqueVisitors")}
                  value={data.metrics.uniqueVisitors.value}
                  icon={Users}
                  tone="slate"
                />
                <StatsCard
                  title={t("analytics.revenue")}
                  value={formatCurrency(data.metrics.revenue.value, currency)}
                  icon={Wallet}
                  tone="green"
                />
                <StatsCard
                  title={t("analytics.averageOrder")}
                  value={formatCurrency(data.metrics.averageOrderValue.value, currency)}
                  icon={ShoppingBag}
                  tone="red"
                />
                <StatsCard
                  title={t("analytics.registeredCustomers")}
                  value={data.metrics.customers.value}
                  icon={Users}
                  tone="amber"
                />
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <Section title={t("analytics.scansOverview")}>
                  {hasScans ? <AreaChart data={data.scansChart} height={260} /> : <NoData />}
                </Section>
                <Section title={t("analytics.ordersPerDay")}>
                  {hasOrders ? <BarChart data={data.ordersChart} height={260} /> : <NoData />}
                </Section>
              </div>
            </div>
          ) : null}

          {tab === "scans" ? (
            <Section title={t("analytics.scansOverview")} description={t("analytics.scansDescription")}>
              {hasScans ? <AreaChart data={data.scansChart} height={340} /> : <NoData />}
            </Section>
          ) : null}

          {tab === "orders" ? (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <StatsCard title={t("analytics.orders")} value={data.metrics.orders.value} icon={ShoppingBag} tone="red" />
                <StatsCard
                  title={t("analytics.revenue")}
                  value={formatCurrency(data.metrics.revenue.value, currency)}
                  icon={Wallet}
                  tone="green"
                />
                <StatsCard
                  title={t("analytics.averageOrder")}
                  value={formatCurrency(data.metrics.averageOrderValue.value, currency)}
                  icon={TrendingUp}
                  tone="amber"
                />
              </div>
              <Section title={t("analytics.ordersPerDay")}>
                {hasOrders ? <BarChart data={data.ordersChart} height={340} /> : <NoData />}
              </Section>
            </div>
          ) : null}

          {tab === "products" ? (
            <Section title={t("analytics.topProducts")} description={t("analytics.popularProductsDescription")}>
              {data.popularProducts.length ? (
                <ul className="space-y-3">
                  {data.popularProducts.map((product, index) => {
                    const max = Math.max(...data.popularProducts.map((p) => p.views), 1);
                    return (
                      <li key={product.id} className="flex items-center gap-3">
                        <span className="w-5 text-sm font-semibold text-muted">{index + 1}</span>
                        {product.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={product.imageUrl} alt="" className="h-10 w-10 rounded-token object-cover" />
                        ) : (
                          <span className="flex h-10 w-10 items-center justify-center rounded-token bg-surface text-muted">
                            <UtensilsCrossed className="h-4 w-4" />
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-medium text-heading">{product.name}</p>
                            <span className="shrink-0 text-sm text-muted">
                              {t("analytics.viewsCount", { count: formatNumber(product.views) })}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${Math.max(4, (product.views / max) * 100)}%` }}
                            />
                          </div>
                        </div>
                        <span className="hidden shrink-0 text-sm font-semibold text-heading sm:block">
                          {formatCurrency(product.price, currency)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <NoData />
              )}
            </Section>
          ) : null}

          {tab === "customers" ? (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <StatsCard
                  title={t("analytics.registeredCustomers")}
                  value={data.metrics.customers.value}
                  icon={Users}
                  tone="red"
                />
                <StatsCard
                  title={t("analytics.uniqueVisitors")}
                  value={data.metrics.uniqueVisitors.value}
                  icon={Eye}
                  tone="slate"
                />
              </div>
              <Section title={t("analytics.newCustomersPerDay")}>
                {hasCustomers ? (
                  <BarChart data={data.customersChart} label={t("analytics.customers")} height={320} />
                ) : (
                  <NoData />
                )}
              </Section>
            </div>
          ) : null}
        </>
      )}
        </>
      )}
    </div>
  );
}

function NoData() {
  const t = useT();
  return (
    <EmptyState
      icon={BarChart3}
      title={t("analytics.noData.title")}
      description={t("analytics.noData.description")}
      className="border-0"
    />
  );
}
