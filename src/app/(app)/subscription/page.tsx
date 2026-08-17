"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { PLAN_ORDER, type PlanKey } from "@/lib/constants";
import { billingIntervalLabel, currencyDisplay } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useT } from "@/components/content/content-provider";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Actif",
  TRIALING: "Période d'essai",
  PAST_DUE: "Paiement en retard",
  CANCELLED: "Annulé",
};

type PlanCard = {
  maxProducts: number;
  price: number;
  label: string;
  tagline: string;
  features: string[];
  currency: string;
  billingInterval: string;
  priceLabel: string;
};

type SubscriptionData = {
  subscription: {
    plan: PlanKey;
    status: string;
    startDate: string;
    renewalDate: string | null;
    priceLabel?: string;
  } | null;
  plans: Record<PlanKey, PlanCard>;
  productCount: number;
  stripeConfigured: boolean;
};

export default function SubscriptionPage() {
  const params = useSearchParams();
  const [data, setData] = useState<SubscriptionData | null>(null);
  const [pending, setPending] = useState<PlanKey | null>(null);
  const t = useT();

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/subscription");
      if (!res.ok) throw new Error("Chargement impossible.");
      setData((await res.json()) as SubscriptionData);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const checkout = params.get("checkout");
    if (checkout === "success") toast.success("Paiement confirmé. Votre plan est actif.");
    if (checkout === "cancelled") toast.error("Paiement annulé.");
  }, [params]);

  async function choosePlan(plan: PlanKey) {
    setPending(plan);
    try {
      const res = await fetch("/api/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Changement de plan impossible.");

      if (result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
        return;
      }

      toast.success(result.notice || "Plan mis à jour");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
    } finally {
      setPending(null);
    }
  }

  if (!data) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-40 rounded-2xl" />
        <div className="grid gap-5 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-80 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const currentPlan = (data.subscription?.plan ?? "FREE") as PlanKey;
  const limits = data.plans[currentPlan];
  const hasLimit = Number.isFinite(limits.maxProducts);
  const usage = hasLimit
    ? Math.min(100, Math.round((data.productCount / limits.maxProducts) * 100))
    : null;
  const checkoutStatus = params.get("checkout");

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

      {checkoutStatus === "success" ? (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
          <LogoMark className="h-10 w-10" />
          <div>
            <p className="font-semibold">Abonnement confirmé</p>
            <p className="text-sm text-emerald-700 dark:text-emerald-300">
              Votre plan MenuFlow est maintenant actif.
            </p>
          </div>
        </div>
      ) : null}

      <Section title={t("subscription.currentPlan")}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{limits.label} Plan</p>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                {STATUS_LABEL[data.subscription?.status ?? "ACTIVE"] ?? "Actif"}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {data.subscription?.priceLabel ?? limits.priceLabel}
              {data.subscription?.renewalDate
                ? ` · Renouvellement le ${dateFormatter.format(new Date(data.subscription.renewalDate))}`
                : ""}
            </p>
          </div>

          <div className="w-full max-w-xs">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">Produits</span>
              <span className="font-medium text-slate-900 dark:text-white">
                {data.productCount}
                {hasLimit ? ` / ${limits.maxProducts}` : " · illimités"}
              </span>
            </div>
            <Progress className="mt-2" value={usage ?? 100} label="Utilisation des produits" />
            {usage !== null ? (
              <p className="mt-1.5 text-xs text-slate-400">Vous avez utilisé {usage}% de votre plan.</p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-400">Aucune limite de produits sur ce plan.</p>
            )}
          </div>
        </div>
      </Section>

      <div className="grid gap-5 lg:grid-cols-3">
        {PLAN_ORDER.map((planKey) => {
          const plan = data.plans[planKey];
          const isCurrent = planKey === currentPlan;
          const highlighted = planKey === "PRO";

          return (
            <article
              key={planKey}
              className={cn(
                "relative flex flex-col rounded-2xl border bg-white p-6 dark:bg-slate-900",
                highlighted
                  ? "border-[#E53935] shadow-lg shadow-[#E53935]/10"
                  : "border-slate-200 dark:border-slate-800",
              )}
            >
              {highlighted ? (
                <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-[#E53935] px-3 py-1 text-xs font-semibold text-white">
                  <Sparkles className="h-3 w-3" />
                  {t("subscription.recommended")}
                </span>
              ) : null}

              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{plan.label}</h2>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{plan.tagline}</p>

              <p className="mt-4 flex items-end gap-1">
                <span className="text-3xl font-bold text-slate-900 dark:text-white">{plan.price}</span>
                <span className="pb-1 text-sm text-slate-500">
                  {currencyDisplay(plan.currency)} / {billingIntervalLabel(plan.billingInterval)}
                </span>
              </p>

              <ul className="mt-5 flex-1 space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                className="mt-6 w-full"
                variant={isCurrent ? "secondary" : highlighted ? "default" : "outline"}
                disabled={isCurrent}
                loading={pending === planKey}
                onClick={() => void choosePlan(planKey)}
              >
                {isCurrent
                  ? t("subscription.currentBadge")
                  : plan.price === 0
                    ? `Revenir au ${plan.label}`
                    : `${t("subscription.upgrade")} ${plan.label}`}
              </Button>
            </article>
          );
        })}
      </div>

      <p className="text-xs text-slate-400">
        {data.stripeConfigured
          ? "Les paiements sont traités par Stripe Checkout selon la configuration catalogue."
          : "Mode test : STRIPE_SECRET_KEY n'est pas configuré, les changements de plan sont appliqués sans paiement."}
      </p>
    </div>
  );
}
