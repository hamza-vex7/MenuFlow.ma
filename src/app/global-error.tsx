"use client";

import { BrandError } from "@/components/brand/brand-error";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="fr">
      <body>
        <BrandError
          code="500"
          title="MenuFlow est momentanément indisponible"
          description="Une erreur inattendue s’est produite. Réessayez dans quelques instants."
          actionLabel="Réessayer"
          onRetry={reset}
        />
      </body>
    </html>
  );
}
