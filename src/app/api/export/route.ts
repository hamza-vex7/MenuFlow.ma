import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError } from "@/lib/api";
import { summarizeItems } from "@/lib/orders";

function toCsv(rows: (string | number | null | undefined)[][]) {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const value = cell === null || cell === undefined ? "" : String(cell);
          return /[",;\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
        })
        .join(";"),
    )
    .join("\r\n");
}

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const type = req.nextUrl.searchParams.get("type") || "orders";
    let rows: (string | number | null)[][];

    if (type === "products") {
      const products = await prisma.product.findMany({
        where: { restaurantId: restaurant.id },
        include: { category: true },
        orderBy: { name: "asc" },
      });
      rows = [
        ["Produit", "Catégorie", "Prix", "Devise", "Disponible", "Vues"],
        ...products.map((p) => [
          p.name,
          p.category?.name ?? "",
          p.price,
          restaurant.currency,
          p.isAvailable ? "Oui" : "Non",
          p.views,
        ]),
      ];
    } else if (type === "customers") {
      const customers = await prisma.customer.findMany({
        where: { restaurantId: restaurant.id },
        orderBy: { totalSpent: "desc" },
      });
      rows = [
        ["Client", "Téléphone", "Commandes", "Total dépensé", "Dernière commande"],
        ...customers.map((c) => [
          c.name,
          c.phone ?? "",
          c.totalOrders,
          c.totalSpent,
          c.lastOrderAt ? c.lastOrderAt.toISOString() : "",
        ]),
      ];
    } else {
      const orders = await prisma.order.findMany({
        where: { restaurantId: restaurant.id },
        include: { items: true },
        orderBy: { createdAt: "desc" },
      });
      rows = [
        ["Commande", "Date", "Client", "Téléphone", "Table", "Articles", "Total", "Devise", "Statut"],
        ...orders.map((o) => [
          o.orderNumber,
          o.createdAt.toISOString(),
          o.customerName ?? "",
          o.customerPhone ?? "",
          o.tableNumber ?? "",
          summarizeItems(o.items),
          o.total,
          o.currency,
          o.status,
        ]),
      ];
    }

    const filename = `menuflow-${type}-${new Date().toISOString().slice(0, 10)}.csv`;

    // BOM keeps accented French headers readable when opened in Excel.
    return new Response(`\uFEFF${toCsv(rows)}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (e) {
    return handleApiError(e);
  }
}
