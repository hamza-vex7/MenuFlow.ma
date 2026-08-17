import { BrandError } from "@/components/brand/brand-error";

export const metadata = { title: "Maintenance" };

export default function MaintenancePage() {
  return (
    <BrandError
      title="MenuFlow revient bientôt"
      description="Une courte maintenance est en cours pour améliorer votre expérience."
      actionLabel="Réessayer"
      actionHref="/"
    />
  );
}
