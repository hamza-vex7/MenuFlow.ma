import Link from "next/link";
import { BrandLockup } from "@/components/brand/logo";

const HIGHLIGHTS = [
  "Menu digital prêt en 10 minutes",
  "QR code à imprimer pour chaque table",
  "Commandes reçues directement sur WhatsApp",
];

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-white dark:bg-slate-950 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-[#0F172A] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(229,57,53,0.35),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(229,57,53,0.2),transparent_40%)]" />

        <div className="relative">
          <Link href="/" aria-label="MenuFlow">
            <BrandLockup priority className="w-44" />
          </Link>
          <h1 className="mt-16 max-w-md text-4xl font-semibold leading-tight tracking-tight">
            Le menu digital pensé pour les restaurants marocains.
          </h1>
          <p className="mt-4 max-w-md text-slate-300">
            Créez votre menu, générez votre QR code et recevez vos commandes directement sur WhatsApp.
          </p>

          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-slate-200">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E53935]/20 text-[#E53935]">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
          <p className="text-sm text-slate-300">
            Utilisé par des cafés, snacks et restaurants à travers le Maroc.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link href="/" aria-label="MenuFlow" className="mb-8 inline-flex lg:hidden">
            <BrandLockup priority className="w-32 rounded-2xl" />
          </Link>

          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>

          <div className="mt-8">{children}</div>

          {footer ? <div className="mt-6 text-center text-sm text-slate-500">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}
