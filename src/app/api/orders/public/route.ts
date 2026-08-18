import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { createPublicOrder } from "@/services/orders";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { LOCALE_COOKIE, resolveLocale } from "@/lib/i18n-locales";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const jar = await cookies();
    const locale = resolveLocale(
      (typeof body?.locale === "string" ? body.locale : null) || jar.get(LOCALE_COOKIE)?.value,
    );
    const result = await createPublicOrder(body, { locale });
    return jsonOk(
      {
        order: result.order,
        whatsappUrl: result.whatsappUrl,
      },
      { status: 201 },
    );
  } catch (e) {
    if (e instanceof Error) {
      if (e.message === "NOT_FOUND") return jsonError("Restaurant introuvable.", 404);
      if (e.message === "INVALID_PRODUCTS") return jsonError("Produits invalides dans le panier.", 400);
      if (e.name === "ZodError") return jsonError("Données de commande invalides.", 400);
    }
    return handleApiError(e);
  }
}
