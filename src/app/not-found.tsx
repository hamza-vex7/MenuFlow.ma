import { BrandError } from "@/components/brand/brand-error";

export default function NotFound() {
  return (
    <BrandError
      code="404"
      title="Page introuvable"
      description="La page que vous recherchez n’existe pas ou a été déplacée."
    />
  );
}
