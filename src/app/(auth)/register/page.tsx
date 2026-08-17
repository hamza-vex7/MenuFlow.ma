import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { RegisterForm } from "@/components/auth/register-form";
import { isGoogleAuthConfigured } from "@/services/google-auth";

export const metadata = { title: "Créer un compte | MenuFlow" };

export default function RegisterPage() {
  return (
    <AuthShell
      title="Créer un compte"
      subtitle="Pour les restaurants, cafés, snacks et boulangeries."
      footer={
        <>
          Déjà un compte ?{" "}
          <Link href="/login" className="font-medium text-[#E53935] hover:underline">
            Se connecter
          </Link>
        </>
      }
    >
      <RegisterForm />

      {isGoogleAuthConfigured() ? (
        <>
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            <span className="text-xs text-slate-400">ou</span>
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>
          <GoogleButton label="S'inscrire avec Google" />
        </>
      ) : null}
    </AuthShell>
  );
}
