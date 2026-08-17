"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Save } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { HoursEditor } from "@/components/restaurant/hours-editor";
import { Button } from "@/components/ui/button";
import { FileUpload } from "@/components/ui/file-upload";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/ui/section";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { normalizeOpeningHours, type OpeningHours } from "@/lib/hours";

type Form = {
  name: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  whatsapp: string;
  logoUrl: string | null;
  coverUrl: string | null;
  primaryColor: string;
  menuTheme: "light" | "dark";
  currency: string;
  language: "fr" | "en" | "ar";
  taxRate: string;
  serviceCharge: string;
  openingHours: OpeningHours;
};

export default function RestaurantPage() {
  const [form, setForm] = useState<Form | null>(null);
  const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/restaurant");
      if (!res.ok) throw new Error("Chargement impossible.");
      const { restaurant } = await res.json();
      setSlug(restaurant.slug);
      setForm({
        name: restaurant.name ?? "",
        description: restaurant.description ?? "",
        address: restaurant.address ?? "",
        city: restaurant.city ?? "",
        phone: restaurant.phone ?? "",
        whatsapp: restaurant.whatsapp ?? "",
        logoUrl: restaurant.logoUrl ?? null,
        coverUrl: restaurant.coverUrl ?? null,
        primaryColor: restaurant.primaryColor ?? "#E53935",
        menuTheme: restaurant.menuTheme === "dark" ? "dark" : "light",
        currency: restaurant.currency ?? "DH",
        language: (restaurant.language ?? "fr") as Form["language"],
        taxRate: String(restaurant.taxRate ?? 0),
        serviceCharge: String(restaurant.serviceCharge ?? 0),
        openingHours: normalizeOpeningHours(restaurant.openingHours),
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  async function save() {
    if (!form) return;
    const nextErrors: Record<string, string> = {};
    if (form.name.trim().length < 2) nextErrors.name = "Le nom doit contenir au moins 2 caractères.";
    if (form.whatsapp && !/^[+0-9\s().-]{6,}$/.test(form.whatsapp)) {
      nextErrors.whatsapp = "Numéro WhatsApp invalide.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      toast.error("Vérifiez les champs en rouge.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/restaurant", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          name: form.name.trim(),
          taxRate: Number(form.taxRate) || 0,
          serviceCharge: Number(form.serviceCharge) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Enregistrement impossible.");
      toast.success("Modifications enregistrées");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  }

  if (!form) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-20">
      <PageHeader
        title="Mon restaurant"
        subtitle="Ces informations apparaissent sur votre menu public."
        actions={
          slug ? (
            <Link href={`/menu/${slug}`} target="_blank" rel="noopener noreferrer">
              <Button variant="outline">
                <ExternalLink className="h-4 w-4" />
                Voir mon menu
              </Button>
            </Link>
          ) : null
        }
      />

      <Section title="Informations" description="Nom, description et coordonnées de votre établissement.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nom du restaurant"
            value={form.name}
            error={errors.name}
            onChange={(e) => set("name", e.target.value)}
          />
          <Input label="Ville" value={form.city} onChange={(e) => set("city", e.target.value)} />
          <Textarea
            className="sm:col-span-2"
            label="Description"
            placeholder="Cuisine méditerranéenne au cœur de Casablanca"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />
          <Input label="Adresse" value={form.address} onChange={(e) => set("address", e.target.value)} />
          <Input label="Téléphone" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          <Input
            label="Numéro WhatsApp"
            hint="Utilisé pour recevoir les commandes des clients."
            placeholder="+212 6 12 34 56 78"
            value={form.whatsapp}
            error={errors.whatsapp}
            onChange={(e) => set("whatsapp", e.target.value)}
          />
        </div>
      </Section>

      <Section title="Identité visuelle" description="Logo, image de couverture et couleur de marque.">
        <div className="grid gap-5 sm:grid-cols-2">
          <FileUpload label="Logo" folder="logos" value={form.logoUrl} onChange={(url) => set("logoUrl", url)} />
          <FileUpload
            label="Image de couverture"
            folder="covers"
            value={form.coverUrl}
            onChange={(url) => set("coverUrl", url)}
          />

          <div className="space-y-1.5">
            <label htmlFor="brand-color" className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Couleur principale
            </label>
            <div className="flex items-center gap-2">
              <input
                id="brand-color"
                type="color"
                value={form.primaryColor}
                onChange={(e) => set("primaryColor", e.target.value)}
                className="h-11 w-16 cursor-pointer rounded-xl border border-slate-200 bg-white dark:border-slate-800"
              />
              <span className="text-sm text-slate-500">{form.primaryColor.toUpperCase()}</span>
            </div>
          </div>

          <Select
            label="Thème du menu public"
            value={form.menuTheme}
            onChange={(e) => set("menuTheme", e.target.value as Form["menuTheme"])}
            options={[
              { value: "light", label: "Clair" },
              { value: "dark", label: "Sombre" },
            ]}
          />
        </div>
      </Section>

      <Section title="Horaires d'ouverture" description="Le statut « Ouvert / Fermé » du menu suit ces horaires.">
        <HoursEditor value={form.openingHours} onChange={(hours) => set("openingHours", hours)} />
      </Section>

      <Section title="Configuration du menu" description="Devise, langue et frais appliqués aux commandes.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            label="Devise"
            value={form.currency}
            onChange={(e) => set("currency", e.target.value)}
            options={[
              { value: "DH", label: "Dirham (DH)" },
              { value: "MAD", label: "MAD" },
              { value: "EUR", label: "Euro (€)" },
              { value: "USD", label: "Dollar ($)" },
            ]}
          />
          <Select
            label="Langue du menu"
            value={form.language}
            onChange={(e) => set("language", e.target.value as Form["language"])}
            options={[
              { value: "fr", label: "Français" },
              { value: "ar", label: "العربية" },
              { value: "en", label: "English" },
            ]}
          />
          <Input
            label="TVA (%)"
            type="number"
            min="0"
            max="100"
            value={form.taxRate}
            onChange={(e) => set("taxRate", e.target.value)}
          />
          <Input
            label="Frais de service (%)"
            type="number"
            min="0"
            max="100"
            value={form.serviceCharge}
            onChange={(e) => set("serviceCharge", e.target.value)}
          />
        </div>
      </Section>

      <div className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white/95 p-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 lg:pl-64">
        <div className="mx-auto flex max-w-[1400px] items-center justify-end gap-3 px-1 sm:px-4">
          <span className="mr-auto hidden text-sm text-slate-500 sm:block">
            Les changements sont visibles immédiatement sur votre menu public.
          </span>
          <Button variant="outline" onClick={() => void load()} disabled={saving}>
            Annuler
          </Button>
          <Button loading={saving} onClick={() => void save()}>
            <Save className="h-4 w-4" />
            Enregistrer les modifications
          </Button>
        </div>
      </div>
    </div>
  );
}
