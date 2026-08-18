import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { LoginForm } from "@/components/auth/login-form";
import { isGoogleAuthConfigured } from "@/services/google-auth";
import { t as tServer } from "@/services/content";

export const metadata = { title: "Connexion | MenuFlow" };

export default async function LoginPage() {
  const [title, subtitle, createAccount, noAccount, orLabel, googleContinue] = await Promise.all([
    tServer("auth.login.title"),
    tServer("auth.login.description"),
    tServer("auth.login.createAccount"),
    tServer("auth.login.noAccount"),
    tServer("general.or"),
    tServer("auth.login.googleContinue"),
  ]);

  return (
    <AuthShell
      title={title}
      subtitle={subtitle}
      footer={
        <>
          {noAccount}{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">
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
            <span className="h-px flex-1 bg-surface-hover" />
            <span className="text-xs text-muted">{orLabel}</span>
            <span className="h-px flex-1 bg-surface-hover" />
          </div>
          <GoogleButton label={googleContinue} />
        </>
      ) : null}
    </AuthShell>
  );
}
