import { getSessionUser, getUserRestaurant } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return jsonError("Non authentifié", 401, "UNAUTHORIZED");
    const restaurant = await getUserRestaurant(user.id);
    return jsonOk({ user, restaurant });
  } catch (e) {
    return handleApiError(e);
  }
}
