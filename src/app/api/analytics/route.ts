import { NextRequest } from "next/server";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { getAnalytics, getDashboardStats } from "@/services/analytics";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { canUseFeature } from "@/services/entitlements";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const range = req.nextUrl.searchParams.get("range") || "30d";
    const view = req.nextUrl.searchParams.get("view") || "dashboard";

    if (view === "analytics") {
      await canUseFeature(restaurant.id, "feature.analytics");
      return jsonOk(await getAnalytics(restaurant.id, range));
    }
    return jsonOk(await getDashboardStats(restaurant.id, range));
  } catch (e) {
    return handleApiError(e);
  }
}
