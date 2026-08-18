"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function CheckoutStartPage() {
  const params = useSearchParams();
  const router = useRouter();
  const [message, setMessage] = useState("Préparation du paiement…");

  useEffect(() => {
    const plan = params.get("plan");
    if (!plan || plan === "free") {
      router.replace("/subscription");
      return;
    }
    void (async () => {
      try {
        const res = await fetch("/api/subscription", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan, action: "checkout" }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Impossible de démarrer le paiement.");
        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
          return;
        }
        toast.success(data.notice || "Plan mis à jour");
        router.replace("/subscription");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Erreur");
        toast.error(error instanceof Error ? error.message : "Erreur");
      }
    })();
  }, [params, router]);

  return (
    <div className="mx-auto max-w-lg space-y-3 p-6">
      <Skeleton className="h-8 w-48" />
      <p className="text-sm text-muted">{message}</p>
    </div>
  );
}
