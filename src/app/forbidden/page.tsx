import { BrandError } from "@/components/brand/brand-error";

export const metadata = { title: "Accès non autorisé" };

export default function ForbiddenPage() {
  return (
    <BrandError
      code="403"
      title="Accès non autorisé"
      description="Vous ne disposez pas des permissions nécessaires pour consulter cette page."
      actionLabel="Retour"
    />
  );
}
