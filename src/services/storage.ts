import { mkdir, writeFile } from "fs/promises";
import path from "path";

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "menuflow";

export function isSupabaseStorageConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/**
 * Stores uploads in Supabase Storage when credentials exist, otherwise on the
 * local filesystem so development works with no external service.
 */
export async function storeImage({
  buffer,
  contentType,
  folder,
  filename,
}: {
  buffer: Buffer;
  contentType: string;
  folder: string;
  filename: string;
}) {
  const objectPath = `${folder}/${filename}`;

  if (isSupabaseStorageConfigured()) {
    const base = (process.env.NEXT_PUBLIC_SUPABASE_URL as string).replace(/\/$/, "");
    const res = await fetch(`${base}/storage/v1/object/${BUCKET}/${objectPath}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": contentType,
        "cache-control": "public, max-age=31536000",
        "x-upsert": "true",
      },
      body: new Uint8Array(buffer),
    });

    if (!res.ok) {
      throw new Error(`Téléversement Supabase impossible: ${await res.text()}`);
    }

    return { url: `${base}/storage/v1/object/public/${BUCKET}/${objectPath}`, driver: "supabase" as const };
  }

  const dir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buffer);

  return { url: `/uploads/${objectPath}`, driver: "local" as const };
}
