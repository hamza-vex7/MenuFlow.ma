"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import { Logo, LogoMark } from "@/components/brand/logo";
import { HoursEditor } from "@/components/restaurant/hours-editor";
import { Button } from "@/components/ui/button";
import { FileUpload } from "@/components/ui/file-upload";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { normalizeOpeningHours, type OpeningHours } from "@/lib/hours";
import { cn } from "@/lib/utils";

const STEPS = [
  { title: "Restaurant", description: "Comment s'appelle votre établissement ?" },
  { title: "Informations", description: "Où vous trouver et comment vous joindre." },
  { title: "Identité", description: "Logo, couverture et couleur de marque." },
  { title: "Horaires", description: "Vos jours et heures d'ouverture." },
  { title: "Terminé", description: "Votre menu digital est prêt." },
];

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
  openingHours: OpeningHours;
};

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const res = await fetch("/api/auth/me");
    if (res.status === 401) {
      router.replace("/login");
      return;
    }
    const data = await res.json();
    if (data.restaurant?.onboardingDone) {
      router.replace("/dashboard");
      return;
    }
    setForm({
      name: data.restaurant?.name ?? "",
      description: data.restaurant?.description ?? "",
      address: data.restaurant?.address ?? "",
      city: data.restaurant?.city ?? "",
      phone: data.restaurant?.phone ?? "",
      whatsapp: data.restaurant?.whatsapp ?? "",
      logoUrl: data.restaurant?.logoUrl ?? null,
      coverUrl: data.restaurant?.coverUrl ?? null,
      primaryColor: data.restaurant?.primaryColor ?? "#E53935",
      openingHours: normalizeOpeningHours(data.restaurant?.openingHours),
    });
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  async function save({ finish }: { finish: boolean }) {
    if (!form) return;
    if (step === 0 && form.name.trim().length < 2) {
      setErrors({ name: "Indiquez le nom de votre restaurant." });
      return;
    }
    setErrors({});

    setSaving(true);
    try {
      const res = await fetch("/api/restaurant", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, name: form.name.trim(), onboardingDone: finish }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Enregistrement impossible.");

      if (finish) {
        toast.success("Votre menu est prêt !");
        router.push("/dashboard");
        router.refresh();
      } else {
        setStep((current) => Math.min(STEPS.length - 1, current + 1));
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  }

  if (!form) {
    return (
      <main className="min-h-screen bg-[#F8FAFC] p-6 dark:bg-slate-950">
        <div className="mx-auto max-w-3xl space-y-4">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </main>
    );
  }

  const current = STEPS[step];

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-8 dark:bg-slate-950 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <Logo className="mb-8 justify-center" />

        <ol className="mb-6 flex items-center justify-center gap-1.5 sm:gap-2">
          {STEPS.map((item, index) => (
            <li key={item.title} className="flex items-center gap-1.5 sm:gap-2">
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors",
                  index < step
                    ? "bg-emerald-500 text-white"
                    : index === step
                      ? "bg-[#E53935] text-white"
                      : "bg-white text-slate-400 dark:bg-slate-800",
                )}
              >
                {index < step ? <Check className="h-4 w-4" /> : index + 1}
              </span>
              <span
                className={cn(
                  "hidden text-sm sm:block",
                  index === step ? "font-medium text-slate-900 dark:text-white" : "text-slate-400",
                )}
              >
                {item.title}
              </span>
              {index < STEPS.length - 1 ? (
                <span className="h-px w-3 bg-slate-300 sm:w-6 dark:bg-slate-700" />
              ) : null}
            </li>
          ))}
        </ol>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{current.title}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{current.description}</p>

          <div className="mt-6">
            {step === 0 ? (
              <div className="space-y-4">
                <Input
                  label="Nom du restaurant"
                  placeholder="Le Petit Café"
                  value={form.name}
                  error={errors.name}
                  onChange={(e) => set("name", e.target.value)}
                />
                <Textarea
                  label="Description"
                  placeholder="Café de spécialité et cuisine maison au cœur de Casablanca."
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                />
              </div>
            ) : null}

            {step === 1 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Adresse" value={form.address} onChange={(e) => set("address", e.target.value)} />
                <Input label="Ville" value={form.city} onChange={(e) => set("city", e.target.value)} />
                <Input label="Téléphone" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
                <Input
                  label="Numéro WhatsApp"
                  placeholder="+212 6 12 34 56 78"
                  hint="Les commandes clients arriveront sur ce numéro."
                  value={form.whatsapp}
                  onChange={(e) => set("whatsapp", e.target.value)}
                />
              </div>
            ) : null}

            {step === 2 ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <FileUpload label="Logo" folder="logos" value={form.logoUrl} onChange={(url) => set("logoUrl", url)} />
                <FileUpload
                  label="Image de couverture"
                  folder="covers"
                  value={form.coverUrl}
                  onChange={(url) => set("coverUrl", url)}
                />
                <div className="space-y-1.5">
                  <label htmlFor="onboarding-color" className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    Couleur de marque
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="onboarding-color"
                      type="color"
                      value={form.primaryColor}
                      onChange={(e) => set("primaryColor", e.target.value)}
                      className="h-11 w-16 cursor-pointer rounded-xl border border-slate-200 dark:border-slate-800"
                    />
                    <span className="text-sm text-slate-500">{form.primaryColor.toUpperCase()}</span>
                  </div>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <HoursEditor value={form.openingHours} onChange={(hours) => set("openingHours", hours)} />
            ) : null}

            {step === 4 ? (
              <div className="py-8 text-center">
                <LogoMark className="mx-auto h-20 w-20 rounded-3xl" />
                <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
                  Votre restaurant est prêt.
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Votre menu digital peut maintenant être partagé avec vos clients.
                </p>
              </div>
            ) : null}
          </div>

          <div className="mt-8 flex items-center justify-between gap-3">
            <Button
              variant="outline"
              disabled={step === 0 || saving}
              onClick={() => setStep((current) => Math.max(0, current - 1))}
            >
              <ArrowLeft className="h-4 w-4" />
              Retour
            </Button>
            <Button loading={saving} onClick={() => void save({ finish: step === STEPS.length - 1 })}>
              {step === STEPS.length - 1 ? "Accéder au tableau de bord" : "Continuer"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
