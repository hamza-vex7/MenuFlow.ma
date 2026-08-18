"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { billingIntervalLabel, currencyDisplay } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useT } from "@/components/content/content-provider";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Actif",
  TRIALING: "Essai",
  PAST_DUE: "Paiement en retard",
  CANCELLED: "Annulé",
  EXPIRED: "Expiré",
  INCOMPLETE: "Incomplet",
  UNPAID: "Impayé",
};

type CatalogPlan = {
  id?: string;
  key: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  currency: string;
  billingInterval: string;
  priceLabel: string;
  features: string[];
  maxProducts: number | null;
  maxCategories: number | null;
  staffAccounts: number;
  isActive: boolean;
};

type Sub = {
  plan: string;
  status: string;
  renewalDate: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  priceLabel?: string;
  priceMinor: number | null;
  currency: string;
  billingInterval: string;
};

type Usage = { allowed: boolean; limit: number | null; count: number };

export default function SubscriptionPage() {
  const params = useSearchParams();
  const t = useT();
  const [catalog, setCatalog] = useState<CatalogPlan[] | null>(null);
  const [subscription, setSubscription] = useState<Sub | null>(null);
  const [usage, setUsage] = useState<{ products: Usage; categories: Usage; staff: Usage } | null>(null);
  const [billing, setBilling] = useState<{ provider: string; devSimulator: boolean } | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/subscription");
    if (!res.ok) throw new Error(t("errors.loadFailed"));
    const data = await res.json();
    setCatalog(data.catalog);
    setSubscription(data.subscription);
    setUsage(data.usage);
    setBilling(data.billing);
  }, [t]);

  useEffect(() => {
    void load().catch((error) => toast.error(error instanceof Error ? error.message : t("errors.generic")));
  }, [load, t]);

  useEffect(() => {
    if (params.get("checkout") === "success") {
      toast.message("Paiement reçu. Activation en cours via le prestataire…");
    }
  }, [params]);

  async function post(body: Record<string, unknown>) {
    const res = await fetch("/api/subscription", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || t("subscription.changeFailed"));
    return result;
  }

  async function choosePlan(planKey: string, price: number) {
    setPending(planKey);
    try {
      const result = await post({ plan: planKey, action: price === 0 ? "downgrade_free" : "checkout" });
      if (result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
        return;
      }
      toast.success(result.notice || t("subscription.planUpdated"));
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.generic"));
    } finally {
      setPending(null);
    }
  }

  async function cancel() {
    setPending("cancel");
    try {
      const result = await post({ plan: subscription?.plan ?? "PRO", action: "cancel" });
      toast.success(result.notice);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.generic"));
    } finally {
      setPending(null);
    }
  }

  async function resume() {
    setPending("resume");
    try {
      const result = await post({ plan: subscription?.plan ?? "PRO", action: "resume" });
      toast.success(result.notice);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.generic"));
    } finally {
      setPending(null);
    }
  }

  if (!catalog || !usage) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-40 rounded-card" />
      </div>
    );
  }

  const currentKey = subscription?.plan ?? "FREE";
  const current = catalog.find((p) => p.key === currentKey) ?? catalog[0];
  const periodEnd = subscription?.currentPeriodEnd || subscription?.renewalDate;
  const productsLimit = usage.products.limit;
  const productUsage =
    productsLimit != null ? Math.min(100, Math.round((usage.products.count / Math.max(productsLimit, 1)) * 100)) : null;

  return (
    <div className="space-y-5">
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <LogoMark className="h-10 w-10" />
            {t("subscription.title")}
          </span>
        }
        subtitle={t("subscription.description")}
      />

      <Section
        title={t("subscription.currentPlan")}
        action={
          <Link href="/subscription/billing" className="text-sm font-medium text-primary hover:underline">
            Historique de facturation
          </Link>
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-2xl font-bold text-heading">{current?.name ?? currentKey}</p>
              <span className="rounded-full bg-success-bg px-2 py-0.5 text-xs font-medium text-success">
                {STATUS_LABEL[subscription?.status ?? "ACTIVE"] ?? subscription?.status}
              </span>
              {subscription?.cancelAtPeriodEnd ? (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                  Annulation planifiée
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-muted">
              {subscription?.priceLabel ?? current?.priceLabel}
              {periodEnd ? ` · Prochaine échéance le ${dateFormatter.format(new Date(periodEnd))}` : ""}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {subscription?.cancelAtPeriodEnd ? (
                <Button size="sm" onClick={() => void resume()} loading={pending === "resume"}>
                  Reprendre l&apos;abonnement
                </Button>
              ) : currentKey !== "FREE" ? (
                <Button size="sm" variant="outline" onClick={() => void cancel()} loading={pending === "cancel"}>
                  Annuler à la fin de la période
                </Button>
              ) : null}
              <Link
                href="/pricing"
                className="inline-flex h-8 items-center rounded-lg border border-line px-3 text-xs font-medium"
              >
                Changer de plan
              </Link>
            </div>
          </div>

          <div className="w-full max-w-xs space-y-3">
            <UsageRow label="Produits" usage={usage.products} />
            <UsageRow label="Catégories" usage={usage.categories} />
            <UsageRow label="Équipe" usage={usage.staff} />
            {productUsage != null ? <Progress className="mt-1" value={productUsage} /> : null}
          </div>
        </div>
      </Section>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {catalog.map((plan) => {
          const isCurrent = plan.key === currentKey;
          const highlighted = plan.slug === "pro";
          const currentIndex = catalog.findIndex((p) => p.key === currentKey);
          const planIndex = catalog.findIndex((p) => p.key === plan.key);
          const isDowngrade = planIndex < currentIndex;
          return (
            <article
              key={plan.id ?? plan.key}
              className={cn(
                "relative flex flex-col rounded-card border bg-card p-6",
                highlighted ? "border-primary shadow-lg shadow-primary/10" : "border-line",
              )}
            >
              {highlighted ? (
                <span className="absolute -top-3 start-6 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">
                  <Sparkles className="h-3 w-3" />
                  {t("subscription.recommended")}
                </span>
              ) : null}
              {isCurrent ? (
                <span className="absolute -top-3 end-6 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                  {t("subscription.currentBadge")}
                </span>
              ) : null}
              <h2 className="text-lg font-bold text-heading">{plan.name}</h2>
              <p className="mt-0.5 text-sm text-muted">{plan.tagline}</p>
              <p className="mt-4 flex items-end gap-1">
                <span className="text-3xl font-bold text-heading">{plan.price}</span>
                <span className="pb-1 text-sm text-muted">
                  {currencyDisplay(plan.currency)} / {billingIntervalLabel(plan.billingInterval)}
                </span>
              </p>
              <ul className="mt-5 flex-1 space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-secondary-text">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    {feature}
                  </li>
                ))}
                <li className="text-xs text-muted">
                  Produits : {plan.maxProducts ?? "Illimité"} · Catégories : {plan.maxCategories ?? "Illimité"} · Équipe :{" "}
                  {plan.staffAccounts}
                </li>
              </ul>
              <Button
                className="mt-6 w-full"
                variant={isCurrent ? "secondary" : highlighted ? "default" : "outline"}
                disabled={isCurrent}
                loading={pending === plan.key}
                onClick={() => void choosePlan(plan.key, plan.price)}
              >
                {isCurrent ? t("subscription.currentBadge") : isDowngrade ? `Revenir à ${plan.name}` : `Passer à ${plan.name}`}
              </Button>
            </article>
          );
        })}
      </div>
      <p className="text-xs text-muted">
        {billing?.devSimulator
          ? "Mode développement : le paiement est simulé et n'est pas un vrai encaissement Payzone."
          : "Les paiements en production seront traités par le prestataire configuré (Payzone). Le navigateur n'active jamais un plan payant à lui seul."}
      </p>
    </div>
  );
}

function UsageRow({ label, usage }: { label: string; usage: Usage }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted">{label}</span>
      <span className="font-medium text-heading">
        {usage.count}
        {usage.limit != null ? ` / ${usage.limit}` : " · illimité"}
      </span>
    </div>
  );
}
