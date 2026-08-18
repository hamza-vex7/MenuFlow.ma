"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";

const dateFmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });

type Invoice = {
  id: string;
  invoiceNumber: string;
  description: string;
  planKey: string;
  amountLabel: string;
  status: string;
  issuedAt: string;
};

export default function BillingHistoryPage() {
  const [invoices, setInvoices] = useState<Invoice[] | null>(null);

  useEffect(() => {
    void fetch("/api/subscription/billing")
      .then((r) => r.json())
      .then((data) => setInvoices(data.invoices ?? []));
  }, []);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Facturation"
        subtitle="Historique des paiements et reçus de votre restaurant."
      />
      <Section
        title="Historique"
        action={
          <Link href="/subscription" className="text-sm font-medium text-primary hover:underline">
            Retour à l&apos;abonnement
          </Link>
        }
      >
        {!invoices ? (
          <Skeleton className="h-40" />
        ) : invoices.length === 0 ? (
          <p className="text-sm text-muted">Aucune facture pour le moment.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-start text-sm">
              <thead className="text-xs uppercase text-muted">
                <tr>
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Description</th>
                  <th className="pb-2 font-medium">Plan</th>
                  <th className="pb-2 font-medium">Montant</th>
                  <th className="pb-2 font-medium">Statut</th>
                  <th className="pb-2 font-medium">Facture</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider">
                {invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td className="py-3">{dateFmt.format(new Date(invoice.issuedAt))}</td>
                    <td className="py-3">{invoice.description || "Abonnement MenuFlow"}</td>
                    <td className="py-3">{invoice.planKey}</td>
                    <td className="py-3 font-medium">{invoice.amountLabel}</td>
                    <td className="py-3 capitalize">{invoice.status === "paid" ? "Payé" : invoice.status}</td>
                    <td className="py-3 font-mono text-xs">{invoice.invoiceNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </div>
  );
}
