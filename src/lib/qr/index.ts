import QRCode from "qrcode";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export type QrOptions = {
  url: string;
  size?: number;
  margin?: number;
  color?: string;
  logoEnabled?: boolean;
};

const logoPath = path.join(process.cwd(), "public", "brand", "menuflow-mark.png");

async function brandedQrBuffer(options: QrOptions) {
  const size = options.size ?? 512;
  const qr = await QRCode.toBuffer(options.url, {
    width: size,
    margin: options.margin ?? 2,
    color: {
      dark: options.color ?? "#0F172A",
      light: "#FFFFFF",
    },
    errorCorrectionLevel: "H",
  });

  if (!options.logoEnabled) return qr;

  const plateSize = Math.round(size * 0.2);
  const logoSize = Math.round(size * 0.16);
  const left = Math.round((size - plateSize) / 2);
  const logoInset = Math.round((plateSize - logoSize) / 2);
  const logo = await sharp(await readFile(logoPath)).resize(logoSize, logoSize).png().toBuffer();
  const plate = await sharp({
    create: { width: plateSize, height: plateSize, channels: 4, background: "#FFFFFF" },
  })
    .composite([{ input: logo, left: logoInset, top: logoInset }])
    .png()
    .toBuffer();

  return sharp(qr).composite([{ input: plate, left, top: left }]).png().toBuffer();
}

export async function generateQrDataUrl(options: QrOptions) {
  const buffer = await brandedQrBuffer(options);
  return `data:image/png;base64,${buffer.toString("base64")}`;
}

export async function generateQrSvg(options: QrOptions) {
  const size = options.size ?? 512;
  const svg = await QRCode.toString(options.url, {
    type: "svg",
    width: size,
    margin: options.margin ?? 2,
    color: {
      dark: options.color ?? "#0F172A",
      light: "#FFFFFF",
    },
    errorCorrectionLevel: "H",
  });

  if (!options.logoEnabled) return svg;

  const plateSize = Math.round(size * 0.2);
  const logoSize = Math.round(size * 0.16);
  const platePosition = Math.round((size - plateSize) / 2);
  const logoPosition = Math.round((size - logoSize) / 2);
  const logo = (await readFile(logoPath)).toString("base64");
  const branding = `<rect x="${platePosition}" y="${platePosition}" width="${plateSize}" height="${plateSize}" rx="${Math.round(size * 0.025)}" fill="#fff"/><image href="data:image/png;base64,${logo}" x="${logoPosition}" y="${logoPosition}" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid meet"/>`;
  return svg.replace("</svg>", `${branding}</svg>`);
}

export async function generateQrBuffer(options: QrOptions) {
  return brandedQrBuffer(options);
}
