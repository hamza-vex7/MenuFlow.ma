import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "menuflow_session";

/**
 * `/menu` is the dashboard menu manager while `/menu/[slug]` is the public menu,
 * so only the exact path is guarded here. Role checks live in the pages and APIs.
 */
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/restaurant",
  "/orders",
  "/qr-code",
  "/customers",
  "/analytics",
  "/settings",
  "/subscription",
  "/checkout",
  "/onboarding",
  "/admin",
];

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not configured");
  return new TextEncoder().encode(secret);
}

function redirectToLogin(req: NextRequest, withNext = true) {
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  if (withNext) url.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected =
    pathname === "/menu" ||
    PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  if (!isProtected) return NextResponse.next();

  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return redirectToLogin(req);

  try {
    await jwtVerify(token, getSecret());
  } catch {
    return redirectToLogin(req, false);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/restaurant/:path*",
    "/menu",
    "/orders/:path*",
    "/qr-code/:path*",
    "/customers/:path*",
    "/analytics/:path*",
    "/settings/:path*",
    "/subscription/:path*",
    "/checkout/:path*",
    "/onboarding/:path*",
    "/admin/:path*",
  ],
};
