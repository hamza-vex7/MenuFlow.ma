"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Section } from "@/components/ui/section";

export default function CheckoutSuccessPage() {
  const [status, setStatus] = useState<string>("pending");
  const [plan, setPlan] = useState<string>("");

  useEffect(() => {
    let ticks = 0;
    const timer = setInterval(() => {
      void fetch("/api/subscription")
        .then((r) => r.json())
        .then((data) => {
          const sub = data.subscription;
          setPlan(sub?.plan ?? "");
          setStatus(sub?.status ?? "pending");
        });
      ticks += 1;
      if (ticks > 8) clearInterval(timer);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const active = status === "ACTIVE" || status === "TRIALING";

  return (
    <div className="mx-auto max-w-lg">
      <Section title="Paiement">
        <h1 className="text-xl font-semibold text-heading">
          {active ? "Abonnement activé" : "Paiement reçu"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {active
            ? `Votre plan ${plan} est maintenant actif.`
            : "Votre paiement est en cours de confirmation. L'abonnement s'activera dès que le webhook du prestataire sera vérifié."}
        </p>
        <Link href="/subscription" className="mt-6 inline-flex text-sm font-medium text-primary hover:underline">
          Voir mon abonnement
        </Link>
      </Section>
    </div>
  );
}
