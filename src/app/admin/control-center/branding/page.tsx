"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/ui/section";

/** Branding covers identity only; dashboard colors live in the Theme editor. */
type BrandDraft = {
  "branding.logoUrl": string;
  "branding.markUrl": string;
  "general.appName": string;
};

export default function BrandingStudioPage() {
  const router = useRouter();
  const [draft, setDraft] = useState<BrandDraft | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/control-center");
    if (res.status === 403 || res.status === 401) {
      router.replace("/forbidden");
      return;
    }
    if (!res.ok) return;
    const data = (await res.json()) as { settings: Record<string, unknown> };
    setDraft({
      "branding.logoUrl": String(data.settings["branding.logoUrl"] ?? "/brand/menuflow-lockup.png"),
      "branding.markUrl": String(data.settings["branding.markUrl"] ?? "/brand/menuflow-mark.png"),
      "general.appName": String(data.settings["general.appName"] ?? "MenuFlow"),
    });
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    if (!draft) return;
    setSaving(true);
    try {
      const updates = Object.entries(draft).map(([key, value]) => ({ key, value }));
      const res = await fetch("/api/admin/control-center", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_settings", updates }),
      });
      const result = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(result.error || "Save failed");
      toast.success("Branding published.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error");
    } finally {
      setSaving(false);
    }
  }

  if (!draft) return <div className="p-8 text-sm text-muted">Loading branding…</div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-sidebar px-5 py-4 text-white sm:px-8">
        <div className="mx-auto flex max-w-[1200px] items-center gap-3">
          <LogoMark className="h-8 w-8" />
          <span className="font-semibold">Branding</span>
          <Link href="/admin/control-center" className="ml-auto">
            <Button variant="ghost" className="text-disabled hover:bg-card/10 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
              Control Center
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1200px] gap-5 p-5 lg:grid-cols-2 sm:p-8">
        <Section title="Brand settings">
          <div className="space-y-3">
            <Input
              label="App name"
              value={draft["general.appName"]}
              onChange={(e) => setDraft({ ...draft, "general.appName": e.target.value })}
            />
            {(
              [
                ["branding.logoUrl", "Logo URL"],
                ["branding.markUrl", "Mark URL"],
              ] as const
            ).map(([key, label]) => (
              <Input
                key={key}
                label={label}
                value={draft[key]}
                onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
              />
            ))}
            <Button loading={saving} onClick={() => void save()}>
              <Save className="h-4 w-4" />
              Publish branding
            </Button>

            <div className="rounded-token bg-info-bg p-3 text-xs text-info">
              <p className="font-medium">Les couleurs vivent dans l&apos;éditeur de thème.</p>
              <p className="mt-1">
                Branding gère l&apos;identité (nom, logo, favicon). Le système de couleurs du tableau de bord
                — primaire, sidebar, cartes, boutons, statuts, graphiques — se configure dans{" "}
                <Link href="/admin/control-center/theme" className="underline">
                  Control Center → Theme
                </Link>
                .
              </p>
            </div>
          </div>
        </Section>

        <Section title="Live preview" description="Identité appliquée sur le thème actif">
          <div className="overflow-hidden rounded-card border border-line bg-background p-5">
            <div className="mb-4 flex items-center gap-2 font-semibold text-heading">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={draft["branding.markUrl"]} alt="" className="h-8 w-8 rounded-lg object-contain" />
              {draft["general.appName"]}
            </div>
            <Button className="mb-4">Primary Button</Button>
            <div className="rounded-card border border-line bg-card p-4">
              <p className="font-semibold text-heading">Example Card</p>
              <p className="mt-1 text-sm text-muted">
                Les couleurs proviennent du thème publié, pas de cette page.
              </p>
            </div>
          </div>
        </Section>
      </main>
    </div>
  );
}
