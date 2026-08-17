import { prisma } from "@/lib/db/prisma";
import { percentChange } from "@/lib/utils";
import { rangeDays } from "@/lib/ranges";
import type { PlanKey } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import {
  getSubscriptionPlanByKey,
  subscriptionPriceLabel,
  type PublicPlan,
} from "@/services/pricing";

const DAY_MS = 24 * 60 * 60 * 1000;
const SCAN_TYPES = ["qr_scan", "menu_view"];

function rangeStart(range: string) {
  const days = rangeDays(range);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  if (days > 1) start.setDate(start.getDate() - (days - 1));
  return start;
}

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

/** Charts need a point per day, including days with no events, to avoid misleading gaps. */
function densifySeries(dates: Date[], start: Date, range: string) {
  const counts = new Map<string, number>();
  for (const date of dates) {
    const key = dayKey(date);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const points: { date: string; value: number }[] = [];
  const days = Math.max(1, rangeDays(range));
  for (let i = 0; i < days; i++) {
    const day = new Date(start.getTime() + i * DAY_MS);
    if (day.getTime() > Date.now() + DAY_MS) break;
    const key = dayKey(day);
    points.push({ date: key, value: counts.get(key) ?? 0 });
  }
  return points;
}

function subscriptionUsage(
  subscription: {
    plan: PlanKey;
    status: string;
    renewalDate: Date | null;
    priceMinor: number | null;
    currency: string | null;
    billingInterval: string | null;
  } | null,
  productCount: number,
  catalog: PublicPlan | null,
) {
  if (!subscription || !catalog) return null;

  const renewal = subscription.renewalDate;
  const daysRemaining = renewal
    ? Math.max(0, Math.ceil((renewal.getTime() - Date.now()) / DAY_MS))
    : null;

  const maxProducts = catalog.maxProducts;
  const hasProductLimit = maxProducts != null && Number.isFinite(maxProducts);
  let usagePercent: number;
  let usageLabel: string;

  if (hasProductLimit && maxProducts != null) {
    usagePercent = Math.min(100, Math.round((productCount / maxProducts) * 100));
    usageLabel = `Vous avez utilisé ${usagePercent}% de votre plan (${productCount}/${maxProducts} produits)`;
  } else {
    const elapsed = daysRemaining === null ? 0 : Math.min(30, Math.max(0, 30 - daysRemaining));
    usagePercent = Math.round((elapsed / 30) * 100);
    usageLabel = `Cycle de facturation à ${usagePercent}% · produits illimités`;
  }

  return {
    plan: subscription.plan,
    planLabel: `${catalog.name} Plan`,
    priceLabel: subscriptionPriceLabel(subscription, catalog),
    status: subscription.status,
    renewalDate: renewal,
    daysRemaining,
    usagePercent,
    usageLabel,
    productCount,
    productLimit: hasProductLimit ? maxProducts : null,
  };
}

export async function getDashboardStats(restaurantId: string, range = "30d") {
  const start = rangeStart(range);
  const windowMs = Date.now() - start.getTime();
  const prevStart = new Date(start.getTime() - windowMs);

  const [
    restaurant,
    scans,
    prevScans,
    orders,
    prevOrders,
    products,
    prevProducts,
    menuViews,
    prevViews,
    recentOrders,
    topProducts,
    subscription,
    scanEvents,
  ] = await Promise.all([
    prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { name: true, whatsapp: true, currency: true },
    }),
    prisma.analyticsEvent.count({
      where: { restaurantId, type: { in: SCAN_TYPES }, createdAt: { gte: start } },
    }),
    prisma.analyticsEvent.count({
      where: { restaurantId, type: { in: SCAN_TYPES }, createdAt: { gte: prevStart, lt: start } },
    }),
    prisma.order.count({ where: { restaurantId, createdAt: { gte: start } } }),
    prisma.order.count({ where: { restaurantId, createdAt: { gte: prevStart, lt: start } } }),
    prisma.product.count({ where: { restaurantId } }),
    prisma.product.count({ where: { restaurantId, createdAt: { lt: start } } }),
    prisma.analyticsEvent.count({
      where: { restaurantId, type: "menu_view", createdAt: { gte: start } },
    }),
    prisma.analyticsEvent.count({
      where: { restaurantId, type: "menu_view", createdAt: { gte: prevStart, lt: start } },
    }),
    prisma.order.findMany({
      where: { restaurantId },
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.product.findMany({
      where: { restaurantId },
      orderBy: [{ views: "desc" }, { createdAt: "desc" }],
      take: 5,
      select: {
        id: true,
        name: true,
        imageUrl: true,
        views: true,
        orderItems: { select: { quantity: true } },
      },
    }),
    prisma.subscription.findUnique({ where: { restaurantId } }),
    prisma.analyticsEvent.findMany({
      where: { restaurantId, type: { in: SCAN_TYPES }, createdAt: { gte: start } },
      select: { createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const currency = restaurant?.currency ?? "DH";

  return {
    range,
    restaurant: { name: restaurant?.name ?? "", currency },
    stats: {
      scans: { value: scans, change: percentChange(scans, prevScans) },
      orders: { value: orders, change: percentChange(orders, prevOrders) },
      products: { value: products, change: products - prevProducts },
      menuViews: { value: menuViews, change: percentChange(menuViews, prevViews) },
    },
    chart: densifySeries(scanEvents.map((e) => e.createdAt), start, range),
    recentOrders: recentOrders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      tableNumber: order.tableNumber,
      total: order.total,
      currency: order.currency,
      createdAt: order.createdAt,
      items: order.items.map((item) => ({ quantity: item.quantity, productName: item.productName })),
      whatsappUrl:
        order.customerPhone || restaurant?.whatsapp
          ? buildWhatsAppUrl({
              restaurantName: restaurant?.name ?? "",
              whatsappNumber: order.customerPhone || restaurant?.whatsapp || "",
              lines: order.items.map((item) => ({
                name: item.productName,
                quantity: item.quantity,
                lineTotal: item.lineTotal,
                currency: order.currency,
              })),
              total: order.total,
              currency: order.currency,
              customerName: order.customerName,
              tableNumber: order.tableNumber,
            })
          : null,
    })),
    topProducts: topProducts.map((product) => ({
      id: product.id,
      name: product.name,
      imageUrl: product.imageUrl,
      views: product.views,
      orders: product.orderItems.reduce((sum, item) => sum + item.quantity, 0),
    })),
    subscription: subscriptionUsage(
      subscription
        ? {
            plan: subscription.plan as PlanKey,
            status: subscription.status,
            renewalDate: subscription.renewalDate,
            priceMinor: subscription.priceMinor,
            currency: subscription.currency,
            billingInterval: subscription.billingInterval,
          }
        : null,
      products,
      await getSubscriptionPlanByKey((subscription?.plan ?? "FREE") as PlanKey),
    ),
  };
}

export async function getAnalytics(restaurantId: string, range = "30d") {
  const start = rangeStart(range);
  const windowMs = Date.now() - start.getTime();
  const prevStart = new Date(start.getTime() - windowMs);

  const [events, prevEvents, orders, prevOrderCount, customers, products, newCustomers] = await Promise.all([
    prisma.analyticsEvent.findMany({
      where: { restaurantId, createdAt: { gte: start } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.analyticsEvent.findMany({
      where: { restaurantId, createdAt: { gte: prevStart, lt: start } },
      select: { type: true },
    }),
    prisma.order.findMany({
      where: { restaurantId, createdAt: { gte: start } },
      include: { items: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.order.count({ where: { restaurantId, createdAt: { gte: prevStart, lt: start } } }),
    prisma.customer.count({ where: { restaurantId } }),
    prisma.product.findMany({
      where: { restaurantId },
      orderBy: [{ views: "desc" }, { name: "asc" }],
      take: 8,
      select: { id: true, name: true, imageUrl: true, views: true, price: true },
    }),
    prisma.customer.findMany({
      where: { restaurantId, createdAt: { gte: start } },
      select: { createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const scanEvents = events.filter((e) => SCAN_TYPES.includes(e.type));
  const prevScanEvents = prevEvents.filter((e) => SCAN_TYPES.includes(e.type));
  const menuViewEvents = events.filter((e) => e.type === "menu_view");
  const prevMenuViews = prevEvents.filter((e) => e.type === "menu_view").length;

  const visitors = new Set<string>();
  for (const event of menuViewEvents) {
    try {
      const meta = event.metadata ? (JSON.parse(event.metadata) as Record<string, unknown>) : null;
      visitors.add(String(meta?.visitor ?? event.id));
    } catch {
      visitors.add(event.id);
    }
  }

  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  const orderCount = orders.length;
  const averageOrderValue = orderCount ? revenue / orderCount : 0;
  const conversionRate = menuViewEvents.length
    ? Math.round((orderCount / menuViewEvents.length) * 1000) / 10
    : 0;
  const prevConversion = prevMenuViews ? (prevOrderCount / prevMenuViews) * 100 : 0;

  return {
    range,
    metrics: {
      scans: { value: scanEvents.length, change: percentChange(scanEvents.length, prevScanEvents.length) },
      menuViews: { value: menuViewEvents.length, change: percentChange(menuViewEvents.length, prevMenuViews) },
      orders: { value: orderCount, change: percentChange(orderCount, prevOrderCount) },
      conversionRate: {
        value: conversionRate,
        change: Math.round((conversionRate - prevConversion) * 10) / 10,
      },
      uniqueVisitors: { value: visitors.size },
      revenue: { value: Math.round(revenue * 100) / 100 },
      averageOrderValue: { value: Math.round(averageOrderValue * 100) / 100 },
      customers: { value: customers },
    },
    scansChart: densifySeries(scanEvents.map((e) => e.createdAt), start, range),
    ordersChart: densifySeries(orders.map((o) => o.createdAt), start, range),
    customersChart: densifySeries(newCustomers.map((c) => c.createdAt), start, range),
    popularProducts: products,
  };
}
