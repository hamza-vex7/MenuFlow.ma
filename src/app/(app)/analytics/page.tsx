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
import { formatCurrency, formatNumber } from "@/lib/utils";
import { rangeComparisonLabel } from "@/lib/ranges";
import type { AnalyticsData } from "@/types";

const TABS = [
  { value: "overview", label: "Vue d'ensemble" },
  { value: "scans", label: "Scans" },
  { value: "orders", label: "Commandes" },
  { value: "products", label: "Produits" },
  { value: "customers", label: "Clients" },
];

export default function AnalyticsPage() {
  const [range, setRange] = useState("30d");
  const [tab, setTab] = useState("overview");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [currency, setCurrency] = useState("DH");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (value: string, signal?: AbortSignal) => {
    try {
      const [analyticsRes, meRes] = await Promise.all([
        fetch(`/api/analytics?view=analytics&range=${value}`, { signal }),
        fetch("/api/auth/me", { signal }),
      ]);
      if (!analyticsRes.ok) throw new Error("Impossible de charger les statistiques.");
      setData((await analyticsRes.json()) as AnalyticsData);
      if (meRes.ok) setCurrency((await meRes.json()).restaurant?.currency ?? "DH");
      setLoading(false);
    } catch (error) {
      if (signal?.aborted) return;
      setLoading(false);
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
    }
  }, []);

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
        title="Analytics"
        subtitle="Comprenez comment vos clients utilisent votre menu."
        actions={<RangePicker value={range} onChange={setRange} />}
      />

      <Tabs tabs={TABS} value={tab} onChange={setTab} />

      {loading && !data ? (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[122px] rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : !data ? null : (
        <>
          {tab === "overview" ? (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatsCard
                  title="Total Scans"
                  value={data.metrics.scans.value}
                  change={data.metrics.scans.change}
                  changeLabel={comparison}
                  icon={QrCode}
                  tone="red"
                />
                <StatsCard
                  title="Vues du Menu"
                  value={data.metrics.menuViews.value}
                  change={data.metrics.menuViews.change}
                  changeLabel={comparison}
                  icon={Eye}
                  tone="slate"
                />
                <StatsCard
                  title="Commandes"
                  value={data.metrics.orders.value}
                  change={data.metrics.orders.change}
                  changeLabel={comparison}
                  icon={MessageCircle}
                  tone="green"
                />
                <StatsCard
                  title="Taux de conversion"
                  value={`${data.metrics.conversionRate.value}%`}
                  change={data.metrics.conversionRate.change}
                  changeSuffix=" pts"
                  changeLabel={comparison}
                  icon={TrendingUp}
                  tone="amber"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatsCard
                  title="Visiteurs uniques"
                  value={data.metrics.uniqueVisitors.value}
                  icon={Users}
                  tone="slate"
                />
                <StatsCard
                  title="Chiffre d'affaires"
                  value={formatCurrency(data.metrics.revenue.value, currency)}
                  icon={Wallet}
                  tone="green"
                />
                <StatsCard
                  title="Panier moyen"
                  value={formatCurrency(data.metrics.averageOrderValue.value, currency)}
                  icon={ShoppingBag}
                  tone="red"
                />
                <StatsCard title="Clients enregistrés" value={data.metrics.customers.value} icon={Users} tone="amber" />
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <Section title="Aperçu des Scans">
                  {hasScans ? <AreaChart data={data.scansChart} height={260} /> : <NoData />}
                </Section>
                <Section title="Commandes par jour">
                  {hasOrders ? <BarChart data={data.ordersChart} height={260} /> : <NoData />}
                </Section>
              </div>
            </div>
          ) : null}

          {tab === "scans" ? (
            <Section
              title="Aperçu des Scans"
              description="Scans de QR code et ouvertures de votre menu sur la période."
            >
              {hasScans ? <AreaChart data={data.scansChart} height={340} /> : <NoData />}
            </Section>
          ) : null}

          {tab === "orders" ? (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <StatsCard title="Commandes" value={data.metrics.orders.value} icon={ShoppingBag} tone="red" />
                <StatsCard
                  title="Chiffre d'affaires"
                  value={formatCurrency(data.metrics.revenue.value, currency)}
                  icon={Wallet}
                  tone="green"
                />
                <StatsCard
                  title="Panier moyen"
                  value={formatCurrency(data.metrics.averageOrderValue.value, currency)}
                  icon={TrendingUp}
                  tone="amber"
                />
              </div>
              <Section title="Commandes par jour">
                {hasOrders ? <BarChart data={data.ordersChart} height={340} /> : <NoData />}
              </Section>
            </div>
          ) : null}

          {tab === "products" ? (
            <Section title="Produits populaires" description="Classement par nombre de vues sur votre menu.">
              {data.popularProducts.length ? (
                <ul className="space-y-3">
                  {data.popularProducts.map((product, index) => {
                    const max = Math.max(...data.popularProducts.map((p) => p.views), 1);
                    return (
                      <li key={product.id} className="flex items-center gap-3">
                        <span className="w-5 text-sm font-semibold text-slate-400">{index + 1}</span>
                        {product.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={product.imageUrl} alt="" className="h-10 w-10 rounded-xl object-cover" />
                        ) : (
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                            <UtensilsCrossed className="h-4 w-4" />
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                              {product.name}
                            </p>
                            <span className="shrink-0 text-sm text-slate-500">
                              {formatNumber(product.views)} vues
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-[#E53935]"
                              style={{ width: `${Math.max(4, (product.views / max) * 100)}%` }}
                            />
                          </div>
                        </div>
                        <span className="hidden shrink-0 text-sm font-semibold text-slate-900 sm:block dark:text-white">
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
                <StatsCard title="Clients enregistrés" value={data.metrics.customers.value} icon={Users} tone="red" />
                <StatsCard
                  title="Visiteurs uniques"
                  value={data.metrics.uniqueVisitors.value}
                  icon={Eye}
                  tone="slate"
                />
              </div>
              <Section title="Nouveaux clients par jour">
                {hasCustomers ? <BarChart data={data.customersChart} label="Clients" height={320} /> : <NoData />}
              </Section>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

function NoData() {
  return (
    <EmptyState
      icon={BarChart3}
      title="Pas encore de données"
      description="Les statistiques apparaissent dès que vos clients consultent votre menu."
      className="border-0"
    />
  );
}
