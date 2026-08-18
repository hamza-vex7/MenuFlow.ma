"use client";

import Link from "next/link";
import { Lock } from "lucide-react";

export function UpgradeGate({
  title,
  description,
  requiredPlan = "Pro",
}: {
  title: string;
  description?: string;
  requiredPlan?: string;
}) {
  return (
    <div className="rounded-card border border-line bg-card p-8 text-center">
      <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Lock className="h-5 w-5" />
      </span>
      <h2 className="text-lg font-semibold text-heading">{title}</h2>
      <p className="mt-1 text-sm text-muted">
        {description || `Disponible sur ${requiredPlan}.`}
      </p>
      <Link
        href="/subscription"
        className="mt-5 inline-flex h-10 items-center justify-center rounded-btn bg-[var(--mf-btn-primary-bg)] px-4 text-sm font-medium text-[var(--mf-btn-primary-text)]"
      >
        Passer à {requiredPlan}
      </Link>
    </div>
  );
}
