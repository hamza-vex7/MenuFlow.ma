"use client";

import { Toaster } from "sonner";

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      closeButton
      toastOptions={{
        style: {
          background: "var(--mf-card)",
          color: "var(--mf-text)",
          border: "1px solid var(--mf-card-border)",
          borderRadius: "var(--mf-radius)",
        },
        classNames: {
          success: "[--normal-text:var(--mf-success)]",
          error: "[--normal-text:var(--mf-error)]",
          warning: "[--normal-text:var(--mf-warning)]",
          info: "[--normal-text:var(--mf-info)]",
        },
      }}
    />
  );
}
