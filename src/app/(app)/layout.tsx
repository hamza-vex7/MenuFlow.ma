import { redirect } from "next/navigation";
import { getSessionUser, getUserRestaurant } from "@/lib/auth/session";
import { DashboardShell } from "@/components/dashboard/shell";
import { getSubscriptionPlanByKey } from "@/services/pricing";
import { getMaintenanceConfig } from "@/services/platform-config";
import type { PlanKey } from "@/lib/constants";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const maintenance = await getMaintenanceConfig();
  if (maintenance.enabled && user.role !== "ADMIN") {
    redirect("/maintenance");
  }

  const restaurant = await getUserRestaurant(user.id);
  if (!restaurant) redirect("/register");
  if (!restaurant.onboardingDone) redirect("/onboarding");

  const planKey = (restaurant.subscription?.plan ?? "FREE") as PlanKey;
  const plan = await getSubscriptionPlanByKey(planKey);

  return (
    <DashboardShell
      user={{ name: user.name, email: user.email, avatarUrl: user.avatarUrl }}
      restaurant={{
        name: restaurant.name,
        logoUrl: restaurant.logoUrl,
        slug: restaurant.slug,
        planLabel: `${plan?.name ?? planKey} Plan`,
        plan: planKey,
      }}
    >
      {children}
    </DashboardShell>
  );
}
