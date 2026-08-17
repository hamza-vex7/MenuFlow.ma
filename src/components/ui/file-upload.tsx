"use client";

import * as React from "react";
import { ImagePlus, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./button";
import { cn } from "@/lib/utils";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export function FileUpload({
  value,
  onChange,
  folder = "general",
  className,
  label = "Image",
  hint = "PNG, JPG ou WebP · 5 Mo max",
  aspect = "h-40",
}: {
  value?: string | null;
  onChange: (url: string | null) => void;
  folder?: string;
  className?: string;
  label?: string;
  hint?: string;
  aspect?: string;
}) {
  const [uploading, setUploading] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    if (!ACCEPTED.includes(file.type)) {
      toast.error("Format non supporté. Utilisez PNG, JPG, WebP ou GIF.");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Image trop volumineuse (5 Mo maximum).");
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Téléversement impossible.");
      onChange(data.url);
      toast.success("Image téléversée");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Téléversement impossible.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className={cn("space-y-2", className)}>
      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</p>

      {value ? (
        <div className={cn("relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800", aspect)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Aperçu de l'image" className="h-full w-full object-cover" />
          <div className="absolute right-2 top-2 flex gap-1.5">
            <Button
              type="button"
              size="icon"
              variant="secondary"
              onClick={() => inputRef.current?.click()}
              loading={uploading}
              aria-label="Remplacer l'image"
            >
              {uploading ? null : <Upload className="h-4 w-4" />}
            </Button>
            <Button
              type="button"
              size="icon"
              variant="danger"
              onClick={() => onChange(null)}
              aria-label="Supprimer l'image"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void upload(file);
          }}
          disabled={uploading}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-sm transition-colors",
            aspect,
            dragging
              ? "border-[#E53935] bg-red-50/60 dark:bg-red-950/20"
              : "border-slate-300 bg-slate-50 hover:border-[#E53935]/60 hover:bg-red-50/40 dark:border-slate-700 dark:bg-slate-900/60",
          )}
        >
          {uploading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin text-[#E53935]" />
              <span className="text-slate-500">Téléversement...</span>
            </>
          ) : (
            <>
              <ImagePlus className="h-5 w-5 text-slate-400" />
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Glissez une image ou cliquez
              </span>
              <span className="text-xs text-slate-400">{hint}</span>
            </>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(",")}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void upload(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
