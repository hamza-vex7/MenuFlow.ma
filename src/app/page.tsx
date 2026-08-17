import { redirect } from "next/navigation";
import { getSessionUser, getUserRestaurant } from "@/lib/auth/session";

export default async function HomePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  if (user.role === "ADMIN") redirect("/admin");

  const restaurant = await getUserRestaurant(user.id);
  if (!restaurant) redirect("/register");
  if (!restaurant.onboardingDone) redirect("/onboarding");
  redirect("/dashboard");
}
