import { FeatureLockedError, PlanLimitError, BillingError } from "@/lib/billing-errors";
import { NextResponse } from "next/server";

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function jsonError(message: string, status = 400, code?: string) {
  return NextResponse.json(
    { error: message, code },
    { status },
  );
}

export function handleApiError(error: unknown) {
  if (error instanceof PlanLimitError) {
    return jsonError(error.message, 403, error.code);
  }
  if (error instanceof FeatureLockedError) {
    return jsonError(error.message, 403, error.code);
  }
  if (error instanceof BillingError) {
    return jsonError(error.message, error.status, error.code);
  }
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return jsonError("Veuillez vous connecter.", 401, "UNAUTHORIZED");
    }
    if (error.message === "FORBIDDEN") {
      return jsonError("Accès non autorisé.", 403, "FORBIDDEN");
    }
    if (error.message === "NOT_FOUND") {
      return jsonError("Ressource introuvable.", 404, "NOT_FOUND");
    }
  }
  console.error(error);
  return jsonError("Une erreur est survenue. Veuillez réessayer.", 500, "INTERNAL");
}
