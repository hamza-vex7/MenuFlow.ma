import { prisma } from "@/lib/db/prisma";
import { createOrderSchema } from "@/lib/validations";
import { nextOrderNumber, recordAnalyticsEvent } from "@/services/restaurants";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { parseExtras } from "@/lib/orders";
import { t as translateContent } from "@/services/content";
import { getLanguageConfig, getWhatsAppConfig } from "@/services/platform-config";
import { resolveLocale, type Locale } from "@/lib/i18n-locales";
import { FeatureLockedError } from "@/lib/billing-errors";
import { hasFeature } from "@/services/entitlements";
import { z } from "zod";

export async function createPublicOrder(
  input: z.infer<typeof createOrderSchema>,
  options?: { locale?: string | null },
) {
  const data = createOrderSchema.parse(input);
  const locale: Locale = resolveLocale(options?.locale);

  const restaurant = await prisma.restaurant.findUnique({
    where: { slug: data.restaurantSlug },
  });

  if (!restaurant || !restaurant.isActive) {
    throw new Error("NOT_FOUND");
  }

  const allowed = await hasFeature(restaurant.id, "feature.whatsapp_orders");
  if (!allowed) {
    throw new FeatureLockedError("Les commandes WhatsApp sont disponibles sur le plan Pro.");
  }

  const productIds = [...new Set(data.items.map((i) => i.productId))];
  const products = await prisma.product.findMany({
    where: {
      id: { in: productIds },
      restaurantId: restaurant.id,
      isAvailable: true,
    },
    include: { extras: true },
  });

  if (products.length !== productIds.length) {
    throw new Error("INVALID_PRODUCTS");
  }

  const productMap = new Map(products.map((p) => [p.id, p]));
  const lines = data.items.map((item) => {
    const product = productMap.get(item.productId)!;
    // Extras are re-priced from the database so a tampered payload cannot lower the total.
    const chosenExtras = (item.extraIds ?? [])
      .map((extraId) => product.extras.find((extra) => extra.id === extraId))
      .filter((extra): extra is (typeof product.extras)[number] => Boolean(extra))
      .map((extra) => ({ name: extra.name, price: extra.price }));

    const unitPrice = product.price + chosenExtras.reduce((sum, extra) => sum + extra.price, 0);

    return {
      productId: product.id,
      productName: product.name,
      unitPrice,
      quantity: item.quantity,
      lineTotal: Math.round(unitPrice * item.quantity * 100) / 100,
      extras: chosenExtras.length ? JSON.stringify(chosenExtras) : null,
      notes: item.note?.trim() || null,
    };
  });

  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const tax = subtotal * (restaurant.taxRate / 100);
  const service = subtotal * (restaurant.serviceCharge / 100);
  const total = Math.round((subtotal + tax + service) * 100) / 100;

  const orderNumber = await nextOrderNumber(restaurant.id);

  const result = await prisma.$transaction(async (tx) => {
    let customer = null;
    if (data.customerPhone) {
      customer = await tx.customer.findFirst({
        where: { restaurantId: restaurant.id, phone: data.customerPhone },
      });
    }

    if (!customer) {
      customer = await tx.customer.create({
        data: {
          restaurantId: restaurant.id,
          name: data.customerName,
          phone: data.customerPhone || null,
          totalOrders: 1,
          totalSpent: total,
          lastOrderAt: new Date(),
        },
      });
    } else {
      customer = await tx.customer.update({
        where: { id: customer.id },
        data: {
          name: data.customerName,
          totalOrders: { increment: 1 },
          totalSpent: { increment: total },
          lastOrderAt: new Date(),
        },
      });
    }

    const order = await tx.order.create({
      data: {
        restaurantId: restaurant.id,
        customerId: customer.id,
        orderNumber,
        status: "NEW",
        customerName: data.customerName,
        customerPhone: data.customerPhone || null,
        tableNumber: data.tableNumber || null,
        notes: data.notes || null,
        subtotal,
        total,
        currency: restaurant.currency,
        items: {
          create: lines.map((line) => ({
            productId: line.productId,
            productName: line.productName,
            unitPrice: line.unitPrice,
            quantity: line.quantity,
            lineTotal: line.lineTotal,
            extras: line.extras,
            notes: line.notes,
          })),
        },
      },
      include: { items: true },
    });

    return { order, customer };
  });

  await recordAnalyticsEvent({
    restaurantId: restaurant.id,
    type: "order_created",
    metadata: { orderId: result.order.id, total },
  });

  const [whatsappCfg, languages, contentTemplate] = await Promise.all([
    getWhatsAppConfig(),
    getLanguageConfig(),
    translateContent("whatsapp.template.default", locale),
  ]);

  // `whatsapp.orderTemplate` is a single-language admin override, so it only
  // applies to the platform's default language. Other languages use the
  // per-locale CMS template, otherwise every order message would be French.
  const override = whatsappCfg.orderTemplate?.trim();
  const template = override && locale === resolveLocale(languages.default) ? override : contentTemplate;

  const whatsappUrl = restaurant.whatsapp
    ? buildWhatsAppUrl({
        restaurantName: restaurant.name,
        whatsappNumber: restaurant.whatsapp,
        lines: result.order.items.map((i) => ({
          name: i.productName,
          quantity: i.quantity,
          lineTotal: i.lineTotal,
          currency: restaurant.currency,
          extras: parseExtras(i.extras).map((extra) => extra.name),
          note: i.notes,
        })),
        total: result.order.total,
        currency: restaurant.currency,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        tableNumber: data.tableNumber,
        notes: data.notes,
        template,
        showCustomerPhone: whatsappCfg.showCustomerPhone,
      })
    : null;

  return { ...result, whatsappUrl, restaurant };
}
