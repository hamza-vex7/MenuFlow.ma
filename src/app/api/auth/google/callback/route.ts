import { randomUUID } from "crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { createSession, hashPassword } from "@/lib/auth/session";
import { createRestaurantForUser } from "@/services/restaurants";
import { exchangeGoogleCode, fetchGoogleProfile, isGoogleAuthConfigured } from "@/services/google-auth";
import { absoluteUrl } from "@/lib/utils";

export async function GET(req: NextRequest) {
  if (!isGoogleAuthConfigured()) {
    return NextResponse.redirect(absoluteUrl("/login?error=google_not_configured"));
  }

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const cookieStore = await cookies();
  const expectedState = cookieStore.get("menuflow_oauth_state")?.value;
  cookieStore.delete("menuflow_oauth_state");

  if (!code || !state || state !== expectedState) {
    return NextResponse.redirect(absoluteUrl("/login?error=google_state"));
  }

  try {
    const tokens = await exchangeGoogleCode(code);
    const profile = await fetchGoogleProfile(tokens.access_token);
    const email = profile.email?.toLowerCase();
    if (!email) return NextResponse.redirect(absoluteUrl("/login?error=google_email"));

    let user = await prisma.user.findUnique({ where: { email }, include: { memberships: true } });

    if (!user) {
      const created = await prisma.user.create({
        data: {
          email,
          name: profile.name || email.split("@")[0],
          avatarUrl: profile.picture ?? null,
          // Google accounts sign in through OAuth; this random hash blocks password login.
          passwordHash: await hashPassword(randomUUID() + randomUUID()),
        },
      });
      await createRestaurantForUser({ userId: created.id, name: `${created.name} Restaurant` });
      user = await prisma.user.findUnique({ where: { id: created.id }, include: { memberships: true } });
    } else if (!user.avatarUrl && profile.picture) {
      await prisma.user.update({ where: { id: user.id }, data: { avatarUrl: profile.picture } });
    }

    if (!user) return NextResponse.redirect(absoluteUrl("/login?error=google_user"));

    await createSession(user.id, req.headers.get("user-agent"));

    const membership = await prisma.restaurantMember.findFirst({
      where: { userId: user.id },
      include: { restaurant: true },
    });

    if (user.role === "ADMIN") return NextResponse.redirect(absoluteUrl("/admin"));
    if (!membership?.restaurant.onboardingDone) return NextResponse.redirect(absoluteUrl("/onboarding"));
    return NextResponse.redirect(absoluteUrl("/dashboard"));
  } catch {
    return NextResponse.redirect(absoluteUrl("/login?error=google_failed"));
  }
}
