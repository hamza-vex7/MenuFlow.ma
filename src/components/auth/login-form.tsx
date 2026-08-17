"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/components/content/content-provider";

const GOOGLE_ERRORS: Record<string, string> = {
  google_not_configured: "La connexion Google n'est pas configurée sur cette instance.",
  google_state: "Session Google expirée. Réessayez.",
  google_email: "Impossible de récupérer votre email Google.",
  google_failed: "Connexion Google impossible. Réessayez.",
  google_user: "Compte Google introuvable.",
};

export function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const t = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});

  useEffect(() => {
    const error = search.get("error");
    if (error && GOOGLE_ERRORS[error]) toast.error(GOOGLE_ERRORS[error]);
  }, [search]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (!email) nextErrors.email = t("errors.emailRequired");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = t("errors.invalidEmail");
    if (!password) nextErrors.password = t("errors.invalidPassword");
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors({ form: data.error || t("errors.loginFailed") });
        return;
      }

      toast.success(t("auth.login.success"));
      const next = search.get("next");
      if (data.user?.role === "ADMIN") router.push("/admin");
      else if (!data.restaurant?.onboardingDone) router.push("/onboarding");
      else router.push(next || "/dashboard");
      router.refresh();
    } catch {
      setErrors({ form: t("errors.network") });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Input
        label={t("auth.login.email")}
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
        placeholder="vous@restaurant.ma"
      />
      <Input
        label={t("auth.login.password")}
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
        placeholder="••••••••"
      />

      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-[#E53935]"
          />
          {t("auth.login.rememberMe")}
        </label>
        <Link href="/forgot-password" className="font-medium text-[#E53935] hover:underline">
          {t("auth.login.forgotPassword")}
        </Link>
      </div>

      {errors.form ? (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {errors.form}
        </p>
      ) : null}

      <Button type="submit" className="w-full" loading={loading}>
        {t("auth.login.button")}
      </Button>
    </form>
  );
}
