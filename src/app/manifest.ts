import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MenuFlow — Gestion de restaurant",
    short_name: "MenuFlow",
    description: "Menu digital, QR code et commandes WhatsApp pour restaurants.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#0F172A",
    orientation: "portrait-primary",
    categories: ["business", "food", "productivity"],
    icons: [
      {
        src: "/brand/menuflow-icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/menuflow-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
