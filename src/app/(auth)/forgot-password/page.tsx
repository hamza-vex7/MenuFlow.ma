"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, MailCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ devUrl?: string } | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Email invalide");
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
      if (!res.ok) throw new Error(data.error || "Envoi impossible.");
      setSent({ devUrl: data.devUrl });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Mot de passe oublié"
      subtitle="Nous vous envoyons un lien pour choisir un nouveau mot de passe."
      footer={
        <Link href="/login" className="inline-flex items-center gap-1.5 font-medium text-[#E53935] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Retour à la connexion
        </Link>
      }
    >
      {sent ? (
        <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40">
            <MailCheck className="h-5 w-5" />
          </span>
          <h3 className="mt-3 font-semibold text-slate-900 dark:text-white">Vérifiez votre boîte mail</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Si un compte existe pour <strong>{email}</strong>, un lien de réinitialisation valable 60 minutes vient
            d&apos;être envoyé.
          </p>

          {sent.devUrl ? (
            <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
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
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="vous@restaurant.ma"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          <Button type="submit" className="w-full" loading={loading}>
            Envoyer le lien
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
