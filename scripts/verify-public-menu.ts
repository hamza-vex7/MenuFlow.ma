import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const slug = process.argv[2] ?? "jyttfv-1";

  const restaurant = await prisma.restaurant.findFirst({
    where: { slug, isActive: true },
    select: {
      id: true,
      name: true,
      slug: true,
      currency: true,
      categories: {
        where: { isVisible: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          translations: { select: { locale: true, name: true } },
          products: {
            select: {
              id: true,
              name: true,
              price: true,
              translations: { select: { locale: true, name: true } },
            },
          },
        },
      },
    },
  });

  if (!restaurant) {
    console.log(`NO RESTAURANT for slug "${slug}"`);
    const all = await prisma.restaurant.findMany({ select: { slug: true, isActive: true } });
    console.log("available slugs:", all);
    return;
  }

  const products = restaurant.categories.flatMap((c) => c.products);
  console.log("restaurant:", restaurant.name, "| slug:", restaurant.slug, "| currency:", restaurant.currency);
  console.log("categories:", restaurant.categories.length, "| products:", products.length);
  console.log("category translation rows:", restaurant.categories.reduce((n, c) => n + c.translations.length, 0));
  console.log("product translation rows:", products.reduce((n, p) => n + p.translations.length, 0));
  console.log("sample product:", products[0]?.name, products[0]?.price);

  const counts = await Promise.all([
    prisma.productTranslation.count(),
    prisma.categoryTranslation.count(),
  ]);
  console.log("product_translations table count:", counts[0]);
  console.log("category_translations table count:", counts[1]);
  console.log("QUERY OK");
}

main()
  .catch((e) => {
    console.error("QUERY FAILED:", e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
