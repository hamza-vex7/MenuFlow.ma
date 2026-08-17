import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db/prisma";
import type { Role } from "@prisma/client";

const COOKIE_NAME = "menuflow_session";
const SESSION_DAYS = 30;

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not configured");
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string, userAgent?: string | null) {
  const token = crypto.randomUUID() + crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: { userId, token, expiresAt, userAgent: userAgent?.slice(0, 255) ?? null },
  });

  const jwt = await new SignJWT({ sub: userId, sid: token })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(getSecret());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, jwt, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return token;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const jwt = cookieStore.get(COOKIE_NAME)?.value;
  if (jwt) {
    try {
      const { payload } = await jwtVerify(jwt, getSecret());
      const sid = payload.sid as string | undefined;
      if (sid) {
        await prisma.session.deleteMany({ where: { token: sid } });
      }
    } catch {
      // ignore invalid token
    }
  }
  cookieStore.delete(COOKIE_NAME);
}

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatarUrl: string | null;
};

export async function getSessionUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const jwt = cookieStore.get(COOKIE_NAME)?.value;
  if (!jwt) return null;

  try {
    const { payload } = await jwtVerify(jwt, getSecret());
    const userId = payload.sub;
    const sid = payload.sid as string | undefined;
    if (!userId || !sid) return null;

    const session = await prisma.session.findUnique({
      where: { token: sid },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
      if (session) await prisma.session.delete({ where: { id: session.id } });
      return null;
    }

    return {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
      avatarUrl: session.user.avatarUrl,
    };
  } catch {
    return null;
  }
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

/** Token of the session backing the current request, used to flag "this device". */
export async function getCurrentSessionToken() {
  const cookieStore = await cookies();
  const jwt = cookieStore.get(COOKIE_NAME)?.value;
  if (!jwt) return null;
  try {
    const { payload } = await jwtVerify(jwt, getSecret());
    return (payload.sid as string | undefined) ?? null;
  } catch {
    return null;
  }
}

export async function getUserRestaurant(userId: string) {
  const membership = await prisma.restaurantMember.findFirst({
    where: { userId },
    include: {
      restaurant: {
        include: { subscription: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });
  return membership?.restaurant ?? null;
}

export async function requireRestaurantAccess(userId: string, restaurantId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.role === "ADMIN") {
    const restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId } });
    if (!restaurant) throw new Error("NOT_FOUND");
    return restaurant;
  }

  const membership = await prisma.restaurantMember.findUnique({
    where: {
      restaurantId_userId: { restaurantId, userId },
    },
    include: { restaurant: true },
  });

  if (!membership) throw new Error("FORBIDDEN");
  return membership.restaurant;
}

export { COOKIE_NAME };
