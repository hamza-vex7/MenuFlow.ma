import { prisma } from "@/lib/db/prisma";
import { getCurrentSessionToken, requireUser } from "@/lib/auth/session";
import { handleApiError, jsonOk } from "@/lib/api";

export async function GET() {
  try {
    const user = await requireUser();
    const current = await getCurrentSessionToken();

    const sessions = await prisma.session.findMany({
      where: { userId: user.id, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
      select: { id: true, token: true, userAgent: true, createdAt: true, expiresAt: true },
    });

    return jsonOk({
      sessions: sessions.map(({ token, ...session }) => ({
        ...session,
        isCurrent: token === current,
      })),
    });
  } catch (e) {
    return handleApiError(e);
  }
}

/** Revokes every session except the one making the request. */
export async function DELETE() {
  try {
    const user = await requireUser();
    const current = await getCurrentSessionToken();

    const result = await prisma.session.deleteMany({
      where: { userId: user.id, token: current ? { not: current } : undefined },
    });

    return jsonOk({ revoked: result.count });
  } catch (e) {
    return handleApiError(e);
  }
}
