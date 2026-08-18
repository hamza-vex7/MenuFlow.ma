import { PrismaClient, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_PLAN_CATALOG, PLAN_ORDER } from "../src/lib/constants";
import { CONTENT_DEFAULTS } from "../src/content/defaults";
import type { Locale } from "../src/lib/i18n-locales";

const prisma = new PrismaClient();

function majorToMinor(major: number) {
  return Math.round(major * 100);
}

async function seedContent() {
  for (const item of CONTENT_DEFAULTS) {
    for (const locale of ["fr", "en", "ar", "darija"] as Locale[]) {
      await prisma.contentTranslation.upsert({
        where: { key_locale: { key: item.key, locale } },
        create: {
          key: item.key,
          locale,
          value: item.values[locale] ?? item.values.fr,
          category: item.category,
          description: item.description,
          format: item.format ?? "plain",
          status: "published",
          isActive: true,
        },
        update: {},
      });
    }
  }
}

async function seedSubscriptionPlans() {
  for (const key of PLAN_ORDER) {
    const defaults = DEFAULT_PLAN_CATALOG[key];
    await prisma.subscriptionPlanDef.upsert({
      where: { key },
      create: {
        key,
        slug: defaults.slug,
        name: defaults.name,
        tagline: defaults.tagline,
        description: defaults.description,
        priceMinor: majorToMinor(defaults.priceMajor),
        currency: defaults.currency,
        billingInterval: defaults.billingInterval,
        featuresJson: JSON.stringify(defaults.features),
        maxProducts: defaults.maxProducts,
        maxCategories: defaults.maxCategories,
        whatsappOrdering: defaults.whatsappOrdering,
        analytics: defaults.analytics,
        customBranding: defaults.customBranding,
        customerDb: defaults.customerDb,
        staffAccounts: defaults.staffAccounts,
        rank: key === "BUSINESS" ? 2 : key === "PRO" ? 1 : 0,
        isActive: true,
        displayOrder: defaults.displayOrder,
      },
      update: {
        name: defaults.name,
        tagline: defaults.tagline,
        description: defaults.description,
        priceMinor: majorToMinor(defaults.priceMajor),
        currency: defaults.currency,
        billingInterval: defaults.billingInterval,
        featuresJson: JSON.stringify(defaults.features),
        maxProducts: defaults.maxProducts,
        maxCategories: defaults.maxCategories,
        whatsappOrdering: defaults.whatsappOrdering,
        analytics: defaults.analytics,
        customBranding: defaults.customBranding,
        customerDb: defaults.customerDb,
        staffAccounts: defaults.staffAccounts,
        displayOrder: defaults.displayOrder,
        isActive: true,
      },
    });
  }
}

const DAY = 24 * 60 * 60 * 1000;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

const IMG = {
  margherita: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80",
  fourCheese: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80",
  pepperoni: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=80",
  classicBurger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80",
  chickenBurger: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=80",
  veggieBurger: "https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=900&q=80",
  fries: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=80",
  cola: "https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=900&q=80",
  orange: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=900&q=80",
  mintTea: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=900&q=80",
  coffee: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80",
  tiramisu: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80",
  cheesecake: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80",
  chocolate: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80",
  cover: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=80",
  logo: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=400&q=80",
  snackCover: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1600&q=80",
};

const OPENING_HOURS = JSON.stringify({
  monday: { open: true, from: "10:00", to: "23:00" },
  tuesday: { open: true, from: "10:00", to: "23:00" },
  wednesday: { open: true, from: "10:00", to: "23:00" },
  thursday: { open: true, from: "10:00", to: "23:00" },
  friday: { open: true, from: "10:00", to: "23:59" },
  saturday: { open: true, from: "10:00", to: "23:59" },
  sunday: { open: true, from: "11:00", to: "22:00" },
});

type ProductSeed = {
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  views: number;
  flags?: Partial<Record<"isPopular" | "isFeatured" | "isVegetarian" | "isSpicy" | "isNew", boolean>>;
  extras?: { name: string; price: number }[];
};

const MENU: { name: string; description: string; imageUrl: string; products: ProductSeed[] }[] = [
  {
    name: "Pizzas",
    description: "Pâte maison, cuisson au four à pierre",
    imageUrl: IMG.margherita,
    products: [
      {
        name: "Margherita",
        description: "Sauce tomate, mozzarella, basilic",
        price: 35,
        imageUrl: IMG.margherita,
        views: 245,
        flags: { isPopular: true, isVegetarian: true },
        extras: [
          { name: "Extra mozzarella", price: 8 },
          { name: "Olives", price: 5 },
          { name: "Champignons", price: 6 },
        ],
      },
      {
        name: "4 Fromages",
        description: "Mozzarella, gorgonzola, parmesan, chèvre",
        price: 50,
        imageUrl: IMG.fourCheese,
        views: 120,
        flags: { isVegetarian: true, isFeatured: true },
      },
      {
        name: "Pepperoni",
        description: "Sauce tomate, mozzarella, pepperoni piquant",
        price: 48,
        imageUrl: IMG.pepperoni,
        views: 86,
        flags: { isSpicy: true },
      },
    ],
  },
  {
    name: "Burgers",
    description: "Pain brioché et frites maison",
    imageUrl: IMG.classicBurger,
    products: [
      {
        name: "Classic Burger",
        description: "Steak haché, laitue, tomate, oignon",
        price: 40,
        imageUrl: IMG.classicBurger,
        views: 189,
        flags: { isPopular: true },
        extras: [
          { name: "Cheddar supplémentaire", price: 6 },
          { name: "Bacon", price: 10 },
          { name: "Frites maison", price: 12 },
        ],
      },
      {
        name: "Chicken Burger",
        description: "Poulet grillé, laitue, sauce maison",
        price: 45,
        imageUrl: IMG.chickenBurger,
        views: 140,
      },
      {
        name: "Veggie Burger",
        description: "Galette de légumes, avocat, crudités",
        price: 38,
        imageUrl: IMG.veggieBurger,
        views: 54,
        flags: { isVegetarian: true, isNew: true },
      },
      {
        name: "Frites Maison",
        description: "Pommes de terre fraîches, sel de mer",
        price: 15,
        imageUrl: IMG.fries,
        views: 77,
      },
    ],
  },
  {
    name: "Boissons",
    description: "Fraîches et préparées sur place",
    imageUrl: IMG.cola,
    products: [
      {
        name: "Coca Cola",
        description: "Canette 33 cl bien fraîche",
        price: 12,
        imageUrl: IMG.cola,
        views: 98,
        flags: { isPopular: true },
      },
      {
        name: "Orange Juice",
        description: "Oranges pressées à la commande",
        price: 18,
        imageUrl: IMG.orange,
        views: 71,
        flags: { isVegetarian: true },
      },
      {
        name: "Thé à la Menthe",
        description: "Thé vert et menthe fraîche",
        price: 14,
        imageUrl: IMG.mintTea,
        views: 63,
        flags: { isVegetarian: true },
      },
      {
        name: "Café Latte",
        description: "Double espresso et lait vapeur",
        price: 20,
        imageUrl: IMG.coffee,
        views: 45,
      },
    ],
  },
  {
    name: "Desserts",
    description: "Une note sucrée pour terminer",
    imageUrl: IMG.tiramisu,
    products: [
      {
        name: "Tiramisu",
        description: "Mascarpone, café, cacao amer",
        price: 25,
        imageUrl: IMG.tiramisu,
        views: 68,
        flags: { isPopular: true },
      },
      {
        name: "Cheesecake",
        description: "Coulis de fruits rouges",
        price: 28,
        imageUrl: IMG.cheesecake,
        views: 52,
        flags: { isNew: true },
      },
      {
        name: "Fondant au Chocolat",
        description: "Cœur coulant, glace vanille",
        price: 30,
        imageUrl: IMG.chocolate,
        views: 41,
      },
    ],
  },
];

async function resetDatabase() {
  await prisma.$transaction([
    prisma.adminAuditLog.deleteMany(),
    prisma.themeVersion.deleteMany(),
    prisma.theme.deleteMany(),
    prisma.configurationVersion.deleteMany(),
    prisma.platformAnnouncement.deleteMany(),
    prisma.dashboardWidget.deleteMany(),
    prisma.navigationItem.deleteMany(),
    prisma.featureFlag.deleteMany(),
    prisma.platformSetting.deleteMany(),
    prisma.contentVersion.deleteMany(),
    prisma.contentTranslation.deleteMany(),
    prisma.pricingChangeLog.deleteMany(),
    prisma.subscriptionPlanDef.deleteMany(),
    prisma.analyticsEvent.deleteMany(),
    prisma.productImage.deleteMany(),
    prisma.orderItem.deleteMany(),
    prisma.order.deleteMany(),
    prisma.customer.deleteMany(),
    prisma.product.deleteMany(),
    prisma.category.deleteMany(),
    prisma.qrCode.deleteMany(),
    prisma.subscription.deleteMany(),
    prisma.restaurantMember.deleteMany(),
    prisma.passwordResetToken.deleteMany(),
    prisma.session.deleteMany(),
    prisma.restaurant.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}

/** Builds a rising-then-plateau curve so the demo dashboard charts look realistic. */
function scanCountForDay(dayIndex: number, days: number) {
  const progress = (days - dayIndex) / days;
  const base = 18 + Math.round(progress * 34);
  const wave = Math.round(Math.sin(dayIndex / 2.2) * 6);
  return Math.max(6, base + wave);
}

async function main() {
  await resetDatabase();
  await seedContent();
  await seedSubscriptionPlans();
  const { ensurePlatformDefaults } = await import("../src/services/platform-config");
  await ensurePlatformDefaults();
  const { ensureThemeDefaults } = await import("../src/services/theme");
  await ensureThemeDefaults();

  const [owner, admin, secondOwner] = await Promise.all([
    prisma.user.create({
      data: {
        name: "Sophie Martin",
        email: "demo@menuflow.app",
        passwordHash: await bcrypt.hash("Demo1234!", 12),
        role: "OWNER",
      },
    }),
    prisma.user.create({
      data: {
        name: "Administrateur MenuFlow",
        email: "admin@menuflow.app",
        passwordHash: await bcrypt.hash("Admin1234!", 12),
        role: "ADMIN",
      },
    }),
    prisma.user.create({
      data: {
        name: "Karim Idrissi",
        email: "snack@menuflow.app",
        passwordHash: await bcrypt.hash("Snack1234!", 12),
        role: "OWNER",
      },
    }),
  ]);

  const restaurant = await prisma.restaurant.create({
    data: {
      name: "Le Petit Café",
      slug: "le-petit-cafe",
      description: "Bienvenue ! Découvrez notre menu",
      address: "12 rue des Orangers",
      city: "Marrakech",
      phone: "+212 5 24 00 00 00",
      whatsapp: "+212600000000",
      logoUrl: IMG.logo,
      coverUrl: IMG.cover,
      primaryColor: "#E53935",
      menuTheme: "light",
      currency: "DH",
      language: "fr",
      taxRate: 0,
      serviceCharge: 0,
      onboardingDone: true,
      openingHours: OPENING_HOURS,
      members: { create: { userId: owner.id, role: "OWNER" } },
      subscription: {
        create: {
          plan: "PRO",
          status: "ACTIVE",
          startDate: new Date(Date.now() - 7 * DAY),
          renewalDate: new Date(Date.now() + 23 * DAY),
          priceMinor: majorToMinor(DEFAULT_PLAN_CATALOG.PRO.priceMajor),
          currency: "MAD",
          billingInterval: "month",
        },
      },
      qrCodes: { create: { menuUrl: `${APP_URL}/menu/le-petit-cafe`, brandColor: "#E53935" } },
    },
  });

  const bySlugName = new Map<string, { id: string; name: string; price: number }>();

  for (const [categoryIndex, category] of MENU.entries()) {
    const created = await prisma.category.create({
      data: {
        restaurantId: restaurant.id,
        name: category.name,
        description: category.description,
        imageUrl: category.imageUrl,
        sortOrder: categoryIndex,
      },
    });

    for (const [productIndex, product] of category.products.entries()) {
      const createdProduct = await prisma.product.create({
        data: {
          restaurantId: restaurant.id,
          categoryId: created.id,
          name: product.name,
          description: product.description,
          price: product.price,
          imageUrl: product.imageUrl,
          views: product.views,
          sortOrder: productIndex,
          ...product.flags,
        },
      });

      if (product.extras?.length) {
        await prisma.productExtra.createMany({
          data: product.extras.map((extra, extraIndex) => ({
            productId: createdProduct.id,
            name: extra.name,
            price: extra.price,
            sortOrder: extraIndex,
          })),
        });
      }
      bySlugName.set(product.name, {
        id: createdProduct.id,
        name: createdProduct.name,
        price: createdProduct.price,
      });
    }
  }

  const product = (name: string) => {
    const found = bySlugName.get(name);
    if (!found) throw new Error(`Produit de démonstration manquant: ${name}`);
    return found;
  };

  const customers = await Promise.all(
    [
      { name: "Ahmed Benali", phone: "+212611111111" },
      { name: "Lina Bennis", phone: "+212622222222" },
      { name: "Youssef Alaoui", phone: "+212633333333" },
      { name: "Sara Chakir", phone: "+212644444444" },
    ].map((customer) =>
      prisma.customer.create({ data: { restaurantId: restaurant.id, ...customer } }),
    ),
  );

  const orderSpecs = [
    {
      orderNumber: "1024",
      status: "NEW" as const,
      customer: customers[0],
      tableNumber: "4",
      minutesAgo: 2,
      notes: "Sans oignons",
      lines: [
        { product: product("Margherita"), quantity: 2 },
        { product: product("Classic Burger"), quantity: 1 },
      ],
    },
    {
      orderNumber: "1023",
      status: "PREPARING" as const,
      customer: customers[1],
      tableNumber: "7",
      minutesAgo: 15,
      lines: [
        { product: product("Chicken Burger"), quantity: 1 },
        { product: product("Coca Cola"), quantity: 2 },
      ],
    },
    {
      orderNumber: "1022",
      status: "COMPLETED" as const,
      customer: customers[2],
      tableNumber: "2",
      minutesAgo: 32,
      lines: [{ product: product("4 Fromages"), quantity: 2 }],
    },
    {
      orderNumber: "1021",
      status: "COMPLETED" as const,
      customer: customers[3],
      tableNumber: "9",
      minutesAgo: 45,
      lines: [
        { product: product("Classic Burger"), quantity: 2 },
        { product: product("Frites Maison"), quantity: 1 },
      ],
    },
    {
      orderNumber: "1020",
      status: "COMPLETED" as const,
      customer: customers[0],
      tableNumber: "5",
      minutesAgo: 60 * 26,
      lines: [
        { product: product("Tiramisu"), quantity: 2 },
        { product: product("Café Latte"), quantity: 2 },
      ],
    },
    {
      orderNumber: "1019",
      status: "CANCELLED" as const,
      customer: customers[1],
      tableNumber: "3",
      minutesAgo: 60 * 50,
      lines: [{ product: product("Orange Juice"), quantity: 3 }],
    },
  ];

  for (const spec of orderSpecs) {
    const subtotal = spec.lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
    const createdAt = new Date(Date.now() - spec.minutesAgo * 60 * 1000);

    await prisma.order.create({
      data: {
        restaurantId: restaurant.id,
        customerId: spec.customer.id,
        orderNumber: spec.orderNumber,
        status: spec.status,
        customerName: spec.customer.name,
        customerPhone: spec.customer.phone,
        tableNumber: spec.tableNumber,
        notes: spec.notes ?? null,
        subtotal,
        total: subtotal,
        currency: "DH",
        createdAt,
        items: {
          create: spec.lines.map((line) => ({
            productId: line.product.id,
            productName: line.product.name,
            unitPrice: line.product.price,
            quantity: line.quantity,
            lineTotal: line.product.price * line.quantity,
          })),
        },
      },
    });
  }

  // Customer aggregates mirror the seeded orders instead of using invented totals.
  for (const customer of customers) {
    const orders = await prisma.order.findMany({
      where: { restaurantId: restaurant.id, customerId: customer.id, status: { not: "CANCELLED" } },
      orderBy: { createdAt: "desc" },
    });
    await prisma.customer.update({
      where: { id: customer.id },
      data: {
        totalOrders: orders.length,
        totalSpent: orders.reduce((sum, order) => sum + order.total, 0),
        lastOrderAt: orders[0]?.createdAt ?? null,
      },
    });
  }

  const products = Array.from(bySlugName.values());
  const events: Prisma.AnalyticsEventCreateManyInput[] = [];
  const days = 30;

  for (let dayIndex = 0; dayIndex < days; dayIndex++) {
    const total = scanCountForDay(dayIndex, days);
    for (let i = 0; i < total; i++) {
      const createdAt = new Date(Date.now() - dayIndex * DAY - (i % 12) * 60 * 60 * 1000);
      const isScan = i % 3 === 0;
      events.push({
        restaurantId: restaurant.id,
        type: isScan ? "qr_scan" : "menu_view",
        metadata: JSON.stringify({ visitor: `demo-visitor-${dayIndex}-${i % 9}` }),
        createdAt,
      });
      if (i % 5 === 0) {
        events.push({
          restaurantId: restaurant.id,
          type: "product_view",
          productId: products[(dayIndex + i) % products.length].id,
          metadata: JSON.stringify({ visitor: `demo-visitor-${dayIndex}-${i % 9}` }),
          createdAt,
        });
      }
    }
  }
  await prisma.analyticsEvent.createMany({ data: events });

  // A second restaurant keeps data-isolation and admin views honest in development.
  const snack = await prisma.restaurant.create({
    data: {
      name: "Snack Atlas",
      slug: "snack-atlas",
      description: "Sandwichs, tacos et jus frais",
      city: "Casablanca",
      phone: "+212 5 22 00 00 00",
      whatsapp: "+212655555555",
      coverUrl: IMG.snackCover,
      primaryColor: "#0F172A",
      menuTheme: "dark",
      currency: "DH",
      onboardingDone: true,
      openingHours: OPENING_HOURS,
      members: { create: { userId: secondOwner.id, role: "OWNER" } },
      subscription: {
        create: {
          plan: "FREE",
          status: "ACTIVE",
          priceMinor: 0,
          currency: "MAD",
          billingInterval: "month",
        },
      },
      qrCodes: { create: { menuUrl: `${APP_URL}/menu/snack-atlas`, brandColor: "#0F172A" } },
    },
  });

  const snackCategory = await prisma.category.create({
    data: { restaurantId: snack.id, name: "Sandwichs", description: "Préparés à la commande", sortOrder: 0 },
  });

  await prisma.product.createMany({
    data: [
      {
        restaurantId: snack.id,
        categoryId: snackCategory.id,
        name: "Tacos Poulet",
        description: "Poulet, frites, sauce algérienne",
        price: 35,
        imageUrl: IMG.chickenBurger,
        views: 24,
        sortOrder: 0,
      },
      {
        restaurantId: snack.id,
        categoryId: snackCategory.id,
        name: "Panini Thon",
        description: "Thon, fromage, olives",
        price: 25,
        imageUrl: IMG.veggieBurger,
        views: 12,
        sortOrder: 1,
      },
    ],
  });

  console.log("Seed terminé:");
  console.log(`  Restaurant démo : ${restaurant.name} → /menu/${restaurant.slug}`);
  console.log(`  Propriétaire    : ${owner.email} / Demo1234!`);
  console.log(`  Admin           : ${admin.email} / Admin1234!`);
  console.log(`  2e restaurant   : ${snack.name} (${secondOwner.email} / Snack1234!)`);
  console.log(`  Événements      : ${events.length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
