"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Download, ExternalLink, Printer, QrCode } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { LogoMark } from "@/components/brand/logo";
import { BrandLoader } from "@/components/brand/brand-loader";

type QrData = {
  qr: { id: string; logoEnabled: boolean; brandColor: string; size: number; margin: number };
  menuUrl: string;
  dataUrl: string;
  svg: string;
  restaurant: { name: string; logoUrl: string | null; primaryColor: string };
};

export default function QrCodePage() {
  const [data, setData] = useState<QrData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/qr");
      if (!res.ok) throw new Error("Impossible de générer le QR code.");
      setData((await res.json()) as QrData);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function updateSettings(patch: Partial<QrData["qr"]>) {
    if (!data) return;
    setSaving(true);
    setData({ ...data, qr: { ...data.qr, ...patch } });
    try {
      const res = await fetch("/api/qr", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("Personnalisation non enregistrée.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function copyLink() {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(data.menuUrl);
      setCopied(true);
      toast.success("Lien copié");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Copie impossible. Copiez le lien manuellement.");
    }
  }

  function downloadSvg() {
    if (!data) return;
    const blob = new Blob([data.svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "menuflow-qr.svg";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("QR code SVG téléchargé");
  }

  if (loading) {
    return <BrandLoader label="Génération de votre QR code..." className="min-h-[55vh]" />;
  }

  if (!data) {
    return (
      <div className="space-y-5">
        <PageHeader title="QR Code" subtitle="Générez et téléchargez votre QR code." />
        <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
          <QrCode className="mx-auto mb-3 h-8 w-8 text-slate-300" />
          <p className="font-medium text-slate-900 dark:text-white">
            Votre QR code apparaîtra ici dès que votre menu sera prêt.
          </p>
          <Button className="mt-4" onClick={() => void load()}>
            Réessayer
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <LogoMark className="h-10 w-10" />
            QR Code
          </span>
        }
        subtitle="Générez et téléchargez votre QR code pour le partager en salle."
        actions={
          <a
            href={data.menuUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <ExternalLink className="h-4 w-4" />
            Ouvrir le menu
          </a>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="flex flex-col items-center">
            <div className="relative rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.dataUrl}
                alt={`QR code du menu de ${data.restaurant.name}`}
                className="h-56 w-56 sm:h-64 sm:w-64"
              />
            </div>

            <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
              Scannez ce QR code pour voir votre menu
            </p>

            <div className="mt-5 flex w-full max-w-xl flex-col gap-2 sm:flex-row">
              <div className="flex min-w-0 flex-1 items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
                <span className="truncate text-sm text-slate-600 dark:text-slate-300">{data.menuUrl}</span>
              </div>
              <Button variant="outline" onClick={() => void copyLink()}>
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copié" : "Copier le lien"}
              </Button>
            </div>

            <div className="mt-4 flex w-full max-w-xl flex-wrap justify-center gap-2">
              <a
                href={data.dataUrl}
                download="menuflow-qr.png"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#E53935] px-4 text-sm font-medium text-white hover:bg-[#c62828]"
              >
                <Download className="h-4 w-4" />
                Télécharger PNG
              </a>
              <Button variant="outline" onClick={downloadSvg}>
                <Download className="h-4 w-4" />
                Télécharger SVG
              </Button>
              <Button variant="outline" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                Imprimer
              </Button>
            </div>
          </div>
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Personnalisation</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              La correction d&apos;erreur élevée garde le code lisible même avec un logo au centre.
            </p>

            <div className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="qr-color" className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Couleur du code
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="qr-color"
                    type="color"
                    value={data.qr.brandColor}
                    onChange={(e) => void updateSettings({ brandColor: e.target.value })}
                    className="h-10 w-14 cursor-pointer rounded-xl border border-slate-200 bg-white dark:border-slate-800"
                  />
                  <span className="text-sm text-slate-500">{data.qr.brandColor.toUpperCase()}</span>
                </div>
              </div>

              <Select
                label="Taille"
                value={String(data.qr.size)}
                onChange={(e) => void updateSettings({ size: Number(e.target.value) })}
                options={[
                  { value: "256", label: "Petit (256 px)" },
                  { value: "512", label: "Moyen (512 px)" },
                  { value: "768", label: "Grand (768 px)" },
                  { value: "1024", label: "Impression (1024 px)" },
                ]}
              />

              <Select
                label="Marge"
                value={String(data.qr.margin)}
                onChange={(e) => void updateSettings({ margin: Number(e.target.value) })}
                options={[
                  { value: "0", label: "Aucune" },
                  { value: "2", label: "Normale" },
                  { value: "4", label: "Large" },
                  { value: "6", label: "Très large" },
                ]}
              />

              <Switch
                label="Logo au centre"
                description="Intègre la marque MenuFlow dans les fichiers PNG et SVG."
                checked={data.qr.logoEnabled}
                onChange={(checked) => void updateSettings({ logoEnabled: checked })}
              />

              {saving ? <p className="text-xs text-slate-400">Enregistrement...</p> : null}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Carte à imprimer</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Aperçu du chevalet à poser sur les tables.
            </p>

            <div
              id="qr-print-area"
              className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-700"
            >
              <LogoMark className="mx-auto h-12 w-12" />
              <p className="mt-3 text-base font-bold text-slate-900">{data.restaurant.name}</p>
              <p className="text-sm text-slate-500">Scannez pour voir notre menu</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={data.dataUrl} alt="" className="mx-auto mt-3 h-40 w-40" />
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-400">
                <LogoMark className="h-4 w-4 rounded" />
                Propulsé par MenuFlow
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
