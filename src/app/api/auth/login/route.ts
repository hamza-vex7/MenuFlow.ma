import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { createSession, verifyPassword } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validations";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Données invalides", 400, "VALIDATION");
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
    });

    if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      return jsonError("Email ou mot de passe incorrect.", 401, "INVALID_CREDENTIALS");
    }

    await createSession(user.id, req.headers.get("user-agent"));

    const membership = await prisma.restaurantMember.findFirst({
      where: { userId: user.id },
      include: { restaurant: true },
    });

    return jsonOk({
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      restaurant: membership?.restaurant
        ? {
            id: membership.restaurant.id,
            slug: membership.restaurant.slug,
            onboardingDone: membership.restaurant.onboardingDone,
          }
        : null,
    });
  } catch (e) {
    return handleApiError(e);
  }
}
