"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";

type Payload = {
  checkout: {
    id: string;
    status: string;
    planName: string;
    planKey: string;
    amountLabel: string;
    currency: string;
    billingInterval: string;
    provider: string;
  };
  restaurant: { name: string; slug: string };
  subscription: { plan: string; status: string } | null;
};

export default function CheckoutSessionPage() {
  const params = useParams<{ checkoutId: string }>();
  const router = useRouter();
  const [data, setData] = useState<Payload | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    void fetch(`/api/billing/checkout?id=${params.checkoutId}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Session introuvable");
        setData(await res.json());
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Erreur"));
  }, [params.checkoutId]);

  async function simulate(type: "checkout.completed" | "payment.failed" | "checkout.cancelled") {
    setBusy(type);
    try {
      const res = await fetch("/api/dev/billing/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, checkoutId: params.checkoutId }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Simulation impossible");
      if (type === "checkout.completed") router.push("/checkout/success");
      else if (type === "payment.failed") toast.error("Paiement simulé échoué. L'abonnement n'a pas été activé.");
      else router.push("/checkout/cancel");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur");
    } finally {
      setBusy(null);
    }
  }

  if (!data) return <Skeleton className="h-64 rounded-card" />;

  const { checkout, restaurant } = data;
  const isDev = checkout.provider === "dev";

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <Section title="Paiement">
        <dl className="space-y-2 text-sm">
          <Row label="Restaurant" value={restaurant.name} />
          <Row label="Plan" value={checkout.planName} />
          <Row label="Montant" value={checkout.amountLabel} />
          <Row label="Devise" value={checkout.currency} />
          <Row label="Intervalle" value={checkout.billingInterval} />
          <Row label="Total" value={checkout.amountLabel} />
        </dl>
        <p className="mt-4 text-xs text-muted">
          MenuFlow ne collecte pas de données de carte. Le prestataire de paiement gère les informations sensibles.
        </p>
        {isDev ? (
          <div className="mt-6 space-y-2 rounded-xl border border-dashed border-amber-300 bg-amber-50 p-4">
            <p className="text-sm font-semibold text-amber-900">Simulateur de développement</p>
            <p className="text-xs text-amber-800">
              Ceci n&apos;est pas un paiement Payzone. En production, seul un webhook vérifié active l&apos;abonnement.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <Button onClick={() => void simulate("checkout.completed")} loading={busy === "checkout.completed"}>
                Simuler un paiement réussi
              </Button>
              <Button variant="outline" onClick={() => void simulate("payment.failed")} loading={busy === "payment.failed"}>
                Simuler un paiement échoué
              </Button>
              <Button variant="ghost" onClick={() => void simulate("checkout.cancelled")} loading={busy === "checkout.cancelled"}>
                Simuler une annulation
              </Button>
            </div>
          </div>
        ) : (
          <p className="mt-6 text-sm text-muted">
            En attente du prestataire de paiement. Si le paiement a déjà été effectué, l&apos;activation arrivera via le webhook.
          </p>
        )}
      </Section>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium text-heading">{value}</dd>
    </div>
  );
}
