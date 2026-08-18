import Link from "next/link";
import { Section } from "@/components/ui/section";

export default function CheckoutCancelPage() {
  return (
    <div className="mx-auto max-w-lg">
      <Section title="Paiement">
        <h1 className="text-xl font-semibold text-heading">Paiement annulé</h1>
        <p className="mt-2 text-sm text-muted">
          Aucun montant n&apos;a été débité. Votre plan actuel reste inchangé.
        </p>
        <Link href="/subscription" className="mt-6 inline-flex text-sm font-medium text-primary hover:underline">
          Retour à l&apos;abonnement
        </Link>
      </Section>
    </div>
  );
}
