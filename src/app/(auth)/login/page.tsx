import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { LoginForm } from "@/components/auth/login-form";
import { isGoogleAuthConfigured } from "@/services/google-auth";
import { t as tServer } from "@/services/content";

export const metadata = { title: "Connexion | MenuFlow" };

export default async function LoginPage() {
  const [title, subtitle, createAccount] = await Promise.all([
    tServer("auth.login.title"),
    tServer("auth.login.description"),
    tServer("auth.login.createAccount"),
  ]);

  return (
    <AuthShell
      title={title}
      subtitle={subtitle}
      footer={
        <>
          Pas encore de compte ?{" "}
          <Link href="/register" className="font-medium text-[#E53935] hover:underline">
            {createAccount}
          </Link>
        </>
      }
    >
      <Suspense>
        <LoginForm />
      </Suspense>

      {isGoogleAuthConfigured() ? (
        <>
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            <span className="text-xs text-slate-400">ou</span>
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>
          <GoogleButton label="Continuer avec Google" />
        </>
      ) : null}
    </AuthShell>
  );
}
