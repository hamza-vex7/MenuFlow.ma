import { NextRequest } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { isMailConfigured, passwordResetEmail, sendEmail } from "@/services/mail";
import { absoluteUrl } from "@/lib/utils";

const schema = z.object({ email: z.string().email("Email invalide") });
const TOKEN_TTL_MS = 60 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return jsonError("Email invalide.", 400);

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    // Always answer the same way so the endpoint cannot be used to enumerate accounts.
    if (!user) {
      return jsonOk({ sent: true, delivered: isMailConfigured() });
    }

    const token = `${randomUUID()}${randomUUID()}`.replace(/-/g, "");
    await prisma.passwordResetToken.create({
      data: { userId: user.id, token, expiresAt: new Date(Date.now() + TOKEN_TTL_MS) },
    });

    const url = absoluteUrl(`/reset-password?token=${token}`);
    const emailContent = await passwordResetEmail({ name: user.name, url });
    await sendEmail({
      to: user.email,
      subject: emailContent.subject,
      html: emailContent.html,
    });

    return jsonOk({
      sent: true,
      delivered: isMailConfigured(),
      // Surfaced only in development so the flow is testable without an email provider.
      devUrl: process.env.NODE_ENV === "production" || isMailConfigured() ? undefined : url,
    });
  } catch (e) {
    return handleApiError(e);
  }
}
