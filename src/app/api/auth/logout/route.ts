import { destroySession } from "@/lib/auth/session";
import { handleApiError, jsonOk } from "@/lib/api";

export async function POST() {
  try {
    await destroySession();
    return jsonOk({ ok: true });
  } catch (e) {
    return handleApiError(e);
  }
}
