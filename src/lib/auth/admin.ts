import { requireUser } from "@/lib/auth/session";

/** Platform Control Center — ADMIN role only (server-side). */
export async function requireSuperAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new Error("FORBIDDEN");
  return user;
}
