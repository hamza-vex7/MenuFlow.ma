import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { createSession, hashPassword } from "@/lib/auth/session";
import { registerSchema } from "@/lib/validations";
import { createRestaurantForUser } from "@/services/restaurants";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { getRegistrationConfig } from "@/services/platform-config";

export async function POST(req: NextRequest) {
  try {
    const registration = await getRegistrationConfig();
    if (!registration.allowNew) {
      return jsonError(registration.disabledMessage, 403, "REGISTRATION_CLOSED");
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Données invalides", 400, "VALIDATION");
    }

    const existing = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
    if (existing) {
      return jsonError("Un compte existe déjà avec cet email.", 409, "EMAIL_EXISTS");
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        email: parsed.data.email.toLowerCase(),
        name: parsed.data.ownerName,
        passwordHash,
        role: "OWNER",
      },
    });

    if (!registration.allowRestaurantCreation) {
      await createSession(user.id);
      return jsonOk({
        user: { id: user.id, email: user.email, name: user.name },
        restaurant: null,
      });
    }

    const restaurant = await createRestaurantForUser({
      userId: user.id,
      name: parsed.data.restaurantName,
    });

    await createSession(user.id);

    return jsonOk({
      user: { id: user.id, email: user.email, name: user.name },
      restaurant: { id: restaurant.id, slug: restaurant.slug, onboardingDone: restaurant.onboardingDone },
    });
  } catch (e) {
    return handleApiError(e);
  }
}
