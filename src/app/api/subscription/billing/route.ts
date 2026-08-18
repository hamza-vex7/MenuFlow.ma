import { getUserRestaurant, requireUser } from "@/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { prisma } from "@/lib/db/prisma";
import { formatPriceFromMinor } from "@/lib/money";

export async function GET() {
  try {
    const user = await requireUser();
    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) return jsonError("Restaurant introuvable.", 404);

    const invoices = await prisma.invoice.findMany({
      where: { restaurantId: restaurant.id },
      orderBy: { issuedAt: "desc" },
      take: 50,
    });

    return jsonOk({
      invoices: invoices.map((invoice) => ({
        ...invoice,
        amountLabel: formatPriceFromMinor(invoice.amountMinor, invoice.currency),
      })),
    });
  } catch (e) {
    return handleApiError(e);
  }
}
