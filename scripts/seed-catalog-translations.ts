/**
 * Seeds catalog translations for the demo restaurants.
 *
 * Deliberately partial: categories are fully translated while only some
 * products are, so the public menu renders translated rows and base-column
 * fallbacks side by side.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type Row = { en?: [string, string?]; ar?: [string, string?]; darija?: [string, string?] };

const CATEGORIES: Record<string, Row> = {
  Pizzas: { en: ["Pizzas"], ar: ["بيتزا"], darija: ["بيتزا"] },
  Burgers: { en: ["Burgers"], ar: ["برغر"], darija: ["برݣر"] },
  Boissons: { en: ["Drinks"], ar: ["مشروبات"], darija: ["مشروبات"] },
  Desserts: { en: ["Desserts"], ar: ["حلويات"], darija: ["حلويات"] },
  Sandwichs: { en: ["Sandwiches"], ar: ["سندويتشات"], darija: ["سندويتشات"] },
};

const PRODUCTS: Record<string, Row> = {
  Margherita: {
    en: ["Margherita", "Tomato, mozzarella, basil"],
    ar: ["مارغريتا", "طماطم، موزاريلا، حبق"],
    darija: ["مارݣريتا", "ماطيشة، موزاريلا، حبق"],
  },
  "4 Fromages": {
    en: ["Four Cheese", "Mozzarella, gorgonzola, emmental, goat cheese"],
    ar: ["أربعة أجبان", "موزاريلا، غورغونزولا، إيمنتال، جبن الماعز"],
    darija: ["ربعة جبنات", "موزاريلا، ݣورݣونزولا، إيمنتال، جبن المعز"],
  },
  Pepperoni: {
    en: ["Pepperoni", "Tomato, mozzarella, pepperoni"],
    ar: ["بيبروني", "طماطم، موزاريلا، بيبروني"],
    darija: ["بيبروني", "ماطيشة، موزاريلا، بيبروني"],
  },
  "Tacos Poulet": {
    en: ["Chicken Tacos", "Chicken, fries, cheese sauce"],
    ar: ["تاكوس دجاج", "دجاج، بطاطس مقلية، صوص الجبن"],
    darija: ["تاكوس دجاج", "دجاج، فريت، صوص الفرماج"],
  },
};

async function main() {
  let categoryRows = 0;
  let productRows = 0;

  const categories = await prisma.category.findMany({ select: { id: true, name: true } });
  for (const category of categories) {
    const row = CATEGORIES[category.name];
    if (!row) continue;
    for (const [locale, value] of Object.entries(row)) {
      if (!value) continue;
      await prisma.categoryTranslation.upsert({
        where: { categoryId_locale: { categoryId: category.id, locale } },
        create: { categoryId: category.id, locale, name: value[0], description: value[1] ?? null },
        update: { name: value[0], description: value[1] ?? null },
      });
      categoryRows += 1;
    }
  }

  const products = await prisma.product.findMany({ select: { id: true, name: true } });
  for (const product of products) {
    const row = PRODUCTS[product.name];
    if (!row) continue;
    for (const [locale, value] of Object.entries(row)) {
      if (!value) continue;
      await prisma.productTranslation.upsert({
        where: { productId_locale: { productId: product.id, locale } },
        create: { productId: product.id, locale, name: value[0], description: value[1] ?? null },
        update: { name: value[0], description: value[1] ?? null },
      });
      productRows += 1;
    }
  }

  const untranslated = products.length - Object.keys(PRODUCTS).length;
  console.log(`category translations upserted: ${categoryRows}`);
  console.log(`product translations upserted:  ${productRows}`);
  console.log(`products left untranslated (fallback path): ~${Math.max(untranslated, 0)}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
