"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, MailCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/components/content/content-provider";

export default function ForgotPasswordPage() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ devUrl?: string } | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t("errors.invalidEmail"));
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("auth.forgotPassword.sendFailed"));
      setSent({ devUrl: data.devUrl });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("errors.generic"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title={t("auth.forgotPassword.title")}
      subtitle={t("auth.forgotPassword.subtitle")}
      footer={
        <Link href="/login" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" />
          {t("auth.forgotPassword.backToLogin")}
        </Link>
      }
    >
      {sent ? (
        <div className="rounded-card border border-line p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-token bg-success-bg text-success">
            <MailCheck className="h-5 w-5" />
          </span>
          <h3 className="mt-3 font-semibold text-heading">{t("auth.forgotPassword.checkEmail")}</h3>
          <p className="mt-1 text-sm text-muted">
            {t("auth.forgotPassword.sentDescription", { email })}
          </p>

          {sent.devUrl ? (
            <div className="mt-4 rounded-token bg-warning-bg p-3 text-xs text-amber-800">
              <p className="font-medium">Mode développement</p>
              <p className="mt-1">
                Aucun service d&apos;email n&apos;est configuré (RESEND_API_KEY). Utilisez ce lien :
              </p>
              <Link href={sent.devUrl} className="mt-1.5 block break-all font-medium underline">
                {sent.devUrl}
              </Link>
            </div>
          ) : null}
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Input
            label={t("auth.login.email")}
            type="email"
            autoComplete="email"
            placeholder="vous@restaurant.ma"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          <Button type="submit" className="w-full" loading={loading}>
            {t("buttons.sendLink")}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
