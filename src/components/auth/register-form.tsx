"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    ownerName: "",
    restaurantName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (form.ownerName.trim().length < 2) nextErrors.ownerName = "Nom requis";
    if (form.restaurantName.trim().length < 2) nextErrors.restaurantName = "Nom du restaurant requis";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = "Email invalide";
    if (form.password.length < 8) nextErrors.password = "Minimum 8 caractères";
    if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Les mots de passe ne correspondent pas";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors({ form: data.error || "Erreur d'inscription" });
        return;
      }

      toast.success("Compte créé. Configurons votre restaurant.");
      router.push("/onboarding");
      router.refresh();
    } catch {
      setErrors({ form: "Erreur réseau. Réessayez." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Input
        label="Nom du propriétaire"
        placeholder="Sophie Martin"
        value={form.ownerName}
        onChange={(e) => set("ownerName", e.target.value)}
        error={errors.ownerName}
      />
      <Input
        label="Nom du restaurant"
        placeholder="Le Petit Café"
        value={form.restaurantName}
        onChange={(e) => set("restaurantName", e.target.value)}
        error={errors.restaurantName}
      />
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="vous@restaurant.ma"
        value={form.email}
        onChange={(e) => set("email", e.target.value)}
        error={errors.email}
      />
      <Input
        label="Mot de passe"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        hint="8 caractères minimum"
        value={form.password}
        onChange={(e) => set("password", e.target.value)}
        error={errors.password}
      />
      <Input
        label="Confirmer le mot de passe"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        value={form.confirmPassword}
        onChange={(e) => set("confirmPassword", e.target.value)}
        error={errors.confirmPassword}
      />

      {errors.form ? (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {errors.form}
        </p>
      ) : null}

      <Button type="submit" className="w-full" loading={loading}>
        Créer mon compte
      </Button>
    </form>
  );
}
