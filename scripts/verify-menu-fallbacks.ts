import { pickLocalizedName } from "../src/services/catalog-i18n";
import type { Locale } from "../src/lib/i18n-locales";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const LOCALES: Locale[] = ["fr", "en", "ar", "darija"];

function check(label: string, actual: string, expected: string) {
  const ok = actual === expected;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}: "${actual}"${ok ? "" : ` (expected "${expected}")`}`);
  if (!ok) process.exitCode = 1;
}

function fallbackMatrix() {
  console.log("\n== fallback chain ==");

  const base = { name: "Pizza Margherita", description: "Tomate, mozzarella, basilic" };

  // No translation rows at all -> original database values for every locale.
  for (const locale of LOCALES) {
    const r = pickLocalizedName(base, [], locale);
    check(`no translations / ${locale}`, r.name, "Pizza Margherita");
  }

  // Darija present -> Darija wins.
  check(
    "darija present",
    pickLocalizedName(base, [{ locale: "darija", name: "بيتزا مارغاريتا" }], "darija").name,
    "بيتزا مارغاريتا",
  );

  // Darija missing, Arabic present -> Arabic.
  check(
    "darija -> ar",
    pickLocalizedName(base, [{ locale: "ar", name: "بيتزا مارغريتا" }], "darija").name,
    "بيتزا مارغريتا",
  );

  // Darija + Arabic missing, French row present -> French row.
  check(
    "darija -> fr row",
    pickLocalizedName(base, [{ locale: "fr", name: "Pizza Marguerite" }], "darija").name,
    "Pizza Marguerite",
  );

  // English missing -> falls to French row.
  check(
    "en -> fr row",
    pickLocalizedName(base, [{ locale: "fr", name: "Pizza Marguerite" }], "en").name,
    "Pizza Marguerite",
  );

  // Empty-string translation must not blank out the menu.
  check(
    "empty translation ignored",
    pickLocalizedName(base, [{ locale: "ar", name: "   " }], "ar").name,
    "Pizza Margherita",
  );

  // Translated name with no description keeps the original description.
  const partial = pickLocalizedName(base, [{ locale: "ar", name: "بيتزا", description: null }], "ar");
  check("partial row keeps name", partial.name, "بيتزا");
  check("partial row keeps base description", partial.description ?? "", "Tomate, mozzarella, basilic");

  // Hostile / missing data must not throw.
  console.log("null translations       :", JSON.stringify(pickLocalizedName(base, null, "ar")));
  console.log("undefined translations  :", JSON.stringify(pickLocalizedName(base, undefined, "darija")));
  console.log("missing base name       :", JSON.stringify(pickLocalizedName({ name: null }, [], "fr")));
  console.log("no description anywhere :", JSON.stringify(pickLocalizedName({ name: "Thé" }, [], "en")));
}

async function realDataMatrix() {
  console.log("\n== real database rows ==");
  const restaurants = await prisma.restaurant.findMany({
    where: { isActive: true },
    select: {
      slug: true,
      name: true,
      currency: true,
      categories: {
        where: { isVisible: true },
        select: {
          name: true,
          translations: { select: { locale: true, name: true, description: true } },
          products: {
            select: {
              name: true,
              price: true,
              translations: { select: { locale: true, name: true, description: true } },
            },
          },
        },
      },
    },
  });

  for (const r of restaurants) {
    const products = r.categories.flatMap((c) => c.products);
    console.log(`\n${r.slug} — ${r.categories.length} categories / ${products.length} products`);
    for (const locale of LOCALES) {
      const names = products.slice(0, 3).map((p) => pickLocalizedName(p, p.translations, locale).name);
      const cats = r.categories.slice(0, 3).map((c) => pickLocalizedName(c, c.translations, locale).name);
      const blank = [...names, ...cats].filter((n) => !n || !n.trim()).length;
      console.log(
        `  ${locale.padEnd(7)} cats=[${cats.join(", ")}] products=[${names.join(", ")}] blank=${blank}`,
      );
      if (blank > 0) process.exitCode = 1;
    }
  }
}

fallbackMatrix();
realDataMatrix()
  .catch((e) => {
    console.error("FAILED:", e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
