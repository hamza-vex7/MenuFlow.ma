import { NextRequest } from "next/server";
import { randomUUID } from "crypto";
import { getSessionUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { storeImage } from "@/services/storage";

const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);
const MAX_BYTES = 5 * 1024 * 1024;
const FOLDERS = new Set(["logos", "covers", "products", "categories", "general"]);

/** Magic bytes guard so a renamed file cannot be passed off as an image. */
function looksLikeImage(buffer: Buffer, contentType: string) {
  if (contentType === "image/jpeg") return buffer[0] === 0xff && buffer[1] === 0xd8;
  if (contentType === "image/png") return buffer.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
  if (contentType === "image/gif") return buffer.subarray(0, 3).toString("ascii") === "GIF";
  if (contentType === "image/webp") {
    return buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP";
  }
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return jsonError("Veuillez vous connecter.", 401);

    const form = await req.formData();
    const file = form.get("file");
    const requestedFolder = String(form.get("folder") || "general").replace(/[^a-z0-9-_]/gi, "");
    const folder = FOLDERS.has(requestedFolder) ? requestedFolder : "general";

    if (!(file instanceof File)) return jsonError("Fichier manquant.", 400);

    const extension = ALLOWED.get(file.type);
    if (!extension) return jsonError("Type de fichier non supporté.", 400);
    if (file.size > MAX_BYTES) return jsonError("Fichier trop volumineux (max 5 Mo).", 400);

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!looksLikeImage(buffer, file.type)) {
      return jsonError("Ce fichier n'est pas une image valide.", 400);
    }

    const { url } = await storeImage({
      buffer,
      contentType: file.type,
      folder,
      filename: `${Date.now()}-${randomUUID().slice(0, 8)}.${extension}`,
    });

    return jsonOk({ url });
  } catch (e) {
    return handleApiError(e);
  }
}
