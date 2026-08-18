"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/components/content/content-provider";

function ResetForm() {
  const t = useT();
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  if (!token) {
    return (
      <div className="rounded-card bg-danger-bg p-5 text-sm text-danger">
        {t("auth.resetPassword.incompleteLink")}{" "}
        <Link href="/forgot-password" className="font-medium underline">
          {t("auth.resetPassword.requestNew")}
        </Link>
      </div>
    );
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (password.length < 8) nextErrors.password = t("settings.errors.passwordMin");
    if (password !== confirmPassword) nextErrors.confirmPassword = t("settings.errors.passwordMismatch");
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("auth.resetPassword.failed"));
      toast.success(t("auth.resetPassword.success"));
      router.push("/login");
    } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : t("errors.generic") });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Input
        label={t("settings.password.new")}
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
        hint={t("settings.errors.passwordMin")}
      />
      <Input
        label={t("auth.resetPassword.confirmLabel")}
        type="password"
        autoComplete="new-password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        error={errors.confirmPassword}
      />
      {errors.form ? (
        <p role="alert" className="rounded-token bg-danger-bg px-3 py-2 text-sm text-danger">
          {errors.form}
        </p>
      ) : null}
      <Button type="submit" className="w-full" loading={loading}>
        {t("buttons.resetPassword")}
      </Button>
    </form>
  );
}

function ResetPasswordShell() {
  const t = useT();
  return (
    <AuthShell
      title={t("auth.resetPassword.title")}
      subtitle={t("auth.resetPassword.description")}
      footer={
        <Link href="/login" className="font-medium text-primary hover:underline">
          {t("auth.forgotPassword.backToLogin")}
        </Link>
      }
    >
      <Suspense>
        <ResetForm />
      </Suspense>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return <ResetPasswordShell />;
}
