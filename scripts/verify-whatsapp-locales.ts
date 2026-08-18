/**
 * Read-only check of the localized WhatsApp order message: resolves the
 * template through the content service for each locale and renders it with a
 * representative cart. Creates no orders.
 */
import { buildWhatsAppMessage, buildWhatsAppUrl } from "../src/lib/whatsapp";
import { t } from "../src/services/content";
import { getLanguageConfig, getWhatsAppConfig } from "../src/services/platform-config";
import { LOCALES, resolveLocale, type Locale } from "../src/lib/i18n-locales";

const LINES = [
  { name: "مارݣريتا", quantity: 2, lineTotal: 70, currency: "DH", extras: ["Cheddar"], note: null },
  { name: "Classic Burger", quantity: 1, lineTotal: 40, currency: "DH" },
];

async function main() {
  const cfg = await getWhatsAppConfig();
  const languages = await getLanguageConfig();
  const override = cfg.orderTemplate?.trim();
  console.log("platform orderTemplate override:", override ? "yes" : "no");
  console.log("platform default language:", languages.default);

  for (const locale of LOCALES as readonly Locale[]) {
    const contentTemplate = await t("whatsapp.template.default", locale);
    const template =
      override && locale === resolveLocale(languages.default) ? override : contentTemplate;

    const message = buildWhatsAppMessage({
      restaurantName: "Le Petit Café",
      whatsappNumber: "0612345678",
      lines: LINES,
      total: 110,
      currency: "DH",
      customerName: "Ahmed",
      customerPhone: "0612345678",
      tableNumber: "4",
      notes: null,
      template,
    });

    const url = buildWhatsAppUrl({
      restaurantName: "Le Petit Café",
      whatsappNumber: "0612345678",
      lines: LINES,
      total: 110,
      currency: "DH",
      customerName: "Ahmed",
      template,
    });

    const problems: string[] = [];
    if (/undefined|null|missing\.translation/.test(message)) problems.push("placeholder leak");
    if (/\{[a-zA-Z]+\}/.test(message)) problems.push("unreplaced variable");
    if (!message.includes("110 DH")) problems.push("total missing");
    if (!url.startsWith("https://wa.me/212612345678?text=")) problems.push("bad wa.me url");

    console.log(`\n--- ${locale} ${problems.length ? `FAIL(${problems.join(", ")})` : "PASS"} ---`);
    console.log(message);
    if (problems.length) process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error("FAILED:", e);
  process.exitCode = 1;
});
