import { BrandError } from "@/components/brand/brand-error";
import { getMaintenanceConfig } from "@/services/platform-config";

export const metadata = { title: "Maintenance" };

export default async function MaintenancePage() {
  const maintenance = await getMaintenanceConfig();

  return (
    <BrandError
      title={maintenance.title}
      description={`${maintenance.description}${
        maintenance.estimatedReturn ? ` ${maintenance.estimatedReturn}` : ""
      }`}
      actionLabel="Réessayer"
      actionHref="/"
    />
  );
}
