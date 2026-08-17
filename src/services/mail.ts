import { t } from "@/services/content";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export function isMailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

/**
 * Sends transactional email through Resend when configured. Without an API key the
 * message is logged so local flows (password reset) stay testable end to end.
 */
export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!isMailConfigured()) {
    console.info(`[mail:dev] ${subject} → ${to}\n${html.replace(/<[^>]+>/g, " ").trim()}`);
    return { delivered: false };
  }

  const res = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "MenuFlow <onboarding@resend.dev>",
      to,
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Envoi d'email impossible: ${detail}`);
  }

  return { delivered: true };
}

export async function passwordResetEmail({ name, url }: { name: string; url: string }) {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const logoUrl = `${appUrl}/brand/menuflow-lockup.png`;
  const [subject, body] = await Promise.all([
    t("emails.passwordReset.subject"),
    t("emails.passwordReset.body", "fr", { userName: name, resetLink: url }),
  ]);

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:auto;padding:24px;background:#fff">
      <img src="${logoUrl}" width="150" height="124" alt="MenuFlow" style="display:block;width:150px;height:auto;margin:0 0 20px;border-radius:14px" />
      <div style="color:#4B5563;font-size:14px;line-height:1.6">${body.replace(/\n/g, "<br/>")}</div>
    </div>
  `;

  return { subject, html };
}
