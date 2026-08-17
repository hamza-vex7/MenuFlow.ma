"use client";

import { BrandError } from "@/components/brand/brand-error";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <BrandError
      code="500"
      title="Une erreur est survenue"
      description="MenuFlow n’a pas pu afficher cette page. Vos données sont conservées."
      actionLabel="Réessayer"
      onRetry={reset}
    />
  );
}
