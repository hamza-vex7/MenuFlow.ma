import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireUser, hashPassword, verifyPassword } from "@/lib/auth/session";
import { accountSchema, passwordSchema } from "@/lib/validations";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { isLocale } from "@/lib/i18n-locales";

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const action = body.action as string | undefined;

    // Lightweight locale preference update (language switcher).
    if (body.preferredLocale != null && action == null && body.name == null && body.email == null) {
      if (!isLocale(String(body.preferredLocale))) {
        return jsonError("Locale invalide.", 400);
      }
      const updated = await prisma.user.update({
        where: { id: user.id },
        data: { preferredLocale: String(body.preferredLocale) },
        select: { id: true, preferredLocale: true },
      });
      return jsonOk({ user: updated });
    }

    if (action === "password") {
      const parsed = passwordSchema.safeParse(body);
      if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "Données invalides", 400);

      const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
      if (!dbUser || !(await verifyPassword(parsed.data.currentPassword, dbUser.passwordHash))) {
        return jsonError("Mot de passe actuel incorrect.", 400);
      }

      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: await hashPassword(parsed.data.newPassword) },
      });
      return jsonOk({ ok: true });
    }

    const parsed = accountSchema.safeParse(body);
    if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "Données invalides", 400);

    if (parsed.data.email.toLowerCase() !== user.email) {
      const exists = await prisma.user.findUnique({
        where: { email: parsed.data.email.toLowerCase() },
      });
      if (exists) return jsonError("Cet email est déjà utilisé.", 409);
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        ...(body.preferredLocale && isLocale(String(body.preferredLocale))
          ? { preferredLocale: String(body.preferredLocale) }
          : {}),
      },
    });

    return jsonOk({
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        preferredLocale: updated.preferredLocale,
      },
    });
  } catch (e) {
    return handleApiError(e);
  }
}
