import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { RegisterForm } from "@/components/auth/register-form";
import { isGoogleAuthConfigured } from "@/services/google-auth";
import { getRegistrationConfig } from "@/services/platform-config";
import { t as tServer } from "@/services/content";

export const metadata = { title: "Créer un compte | MenuFlow" };

export default async function RegisterPage() {
  const registration = await getRegistrationConfig();
  const [title, subtitle, hasAccount, loginButton, orLabel, googleRegister, closedTitle] =
    await Promise.all([
      tServer("auth.register.title"),
      tServer("auth.register.subtitle"),
      tServer("auth.register.hasAccount"),
      tServer("buttons.login"),
      tServer("general.or"),
      tServer("auth.register.google"),
      tServer("auth.register.closed.title"),
    ]);

  if (!registration.allowNew) {
    return (
      <AuthShell title={closedTitle} subtitle={registration.disabledMessage}>
        <Link
          href="/login"
          className="inline-flex h-10 w-full items-center justify-center rounded-token bg-primary text-sm font-medium text-white"
        >
          {loginButton}
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={title}
      subtitle={subtitle}
      footer={
        <>
          {hasAccount}{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            {loginButton}
          </Link>
        </>
      }
    >
      <RegisterForm />

      {registration.allowGoogleLogin && isGoogleAuthConfigured() ? (
        <>
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-surface-hover" />
            <span className="text-xs text-muted">{orLabel}</span>
            <span className="h-px flex-1 bg-surface-hover" />
          </div>
          <GoogleButton label={googleRegister} />
        </>
      ) : null}
    </AuthShell>
  );
}
