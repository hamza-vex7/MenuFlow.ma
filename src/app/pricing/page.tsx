"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { billingIntervalLabel, currencyDisplay } from "@/lib/money";
import { cn } from "@/lib/utils";

type Plan = {
  key: string;
  name: string;
  slug: string;
  tagline: string;
  price: number;
  currency: string;
  billingInterval: string;
  features: string[];
  maxProducts: number | null;
  maxCategories?: number | null;
  staffAccounts: number;
};

export default function PricingPage() {
  const [plans, setPlans] = useState<Plan[]>([]);

  useEffect(() => {
    void fetch("/api/plans")
      .then((r) => r.json())
      .then((data) => setPlans(data.plans ?? []));
  }, []);

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <LogoMark className="mx-auto h-12 w-12" />
          <h1 className="mt-4 text-3xl font-bold text-slate-900">Tarifs MenuFlow</h1>
          <p className="mt-2 text-slate-500">Des offres claires en dirhams, sans surprise.</p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {plans.map((plan) => {
            const highlighted = plan.slug === "pro";
            return (
              <article
                key={plan.key}
                className={cn(
                  "relative flex flex-col rounded-2xl border bg-white p-6",
                  highlighted ? "border-red-500 shadow-lg shadow-red-500/10" : "border-slate-200",
                )}
              >
                {highlighted ? (
                  <span className="absolute -top-3 start-6 inline-flex items-center gap-1 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">
                    <Sparkles className="h-3 w-3" />
                    Recommandé
                  </span>
                ) : null}
                <h2 className="text-lg font-bold">{plan.name}</h2>
                <p className="text-sm text-slate-500">{plan.tagline}</p>
                <p className="mt-4 text-3xl font-bold">
                  {plan.price}{" "}
                  <span className="text-sm font-medium text-slate-500">
                    {currencyDisplay(plan.currency)} / {billingIntervalLabel(plan.billingInterval)}
                  </span>
                </p>
                <ul className="mt-5 flex-1 space-y-2 text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-emerald-600" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/checkout?plan=${plan.slug}`}
                  className={cn(
                    "mt-6 inline-flex h-10 items-center justify-center rounded-lg text-sm font-medium",
                    highlighted ? "bg-red-600 text-white" : "border border-slate-200 text-slate-800",
                  )}
                >
                  {plan.price === 0 ? "Commencer gratuitement" : `Passer à ${plan.name}`}
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
