"use client";

import {
  BarChart3,
  Bell,
  CreditCard,
  LayoutDashboard,
  QrCode,
  Search,
  Settings,
  ShoppingBag,
  Store,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { THEME_TOKENS, type ThemeTokens } from "@/content/theme-defaults";

/** Inline CSS custom properties so the preview never touches global styles. */
export function tokensToStyle(tokens: ThemeTokens): React.CSSProperties {
  const style: Record<string, string> = {};
  for (const def of THEME_TOKENS) {
    const value = tokens[def.key];
    if (typeof value === "string" && value) style[def.cssVar] = value;
  }
  return style as React.CSSProperties;
}

const NAV = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Restaurant", icon: Store, active: false },
  { label: "Menu", icon: UtensilsCrossed, active: false },
  { label: "Commandes", icon: ShoppingBag, active: false },
  { label: "QR Code", icon: QrCode, active: false },
  { label: "Clients", icon: Users, active: false },
  { label: "Analytics", icon: BarChart3, active: false },
  { label: "Abonnement", icon: CreditCard, active: false },
];

const STATS = [
  { label: "Scans", value: "1 864", delta: "+12%" },
  { label: "Commandes", value: "237", delta: "+8%" },
  { label: "Produits", value: "42", delta: "+3" },
];

const CHART = [42, 58, 47, 72, 64, 88, 76, 95, 81, 68, 92, 79];

const ORDERS = [
  { id: "#1042", name: "Yassine B.", total: "184 DH", status: "completed", label: "Terminée" },
  { id: "#1041", name: "Salma R.", total: "96 DH", status: "pending", label: "En attente" },
  { id: "#1040", name: "Omar T.", total: "212 DH", status: "processing", label: "En cours" },
  { id: "#1039", name: "Nadia K.", total: "58 DH", status: "cancelled", label: "Annulée" },
];

/**
 * Mock dashboard rendered purely from theme tokens. Every color here reads a
 * `--mf-*` variable, so it mirrors what the real dashboard will look like.
 */
export function ThemePreview({
  tokens,
  dark,
  appName = "MenuFlow",
}: {
  tokens: ThemeTokens;
  dark?: boolean;
  appName?: string;
}) {
  const max = Math.max(...CHART);

  return (
    <div
      className={dark ? "dark" : undefined}
      style={{
        ...tokensToStyle(tokens),
        background: "var(--mf-bg)",
        borderRadius: "var(--mf-card-radius)",
        border: "1px solid var(--mf-border)",
        overflow: "hidden",
      }}
    >
      <div className="flex min-h-[520px]">
        {/* sidebar */}
        <aside
          className="hidden shrink-0 flex-col p-3 sm:flex"
          style={{ background: "var(--mf-sidebar-bg)", width: "min(200px, var(--mf-sidebar-width))" }}
        >
          <div
            className="mb-4 flex items-center gap-2 px-2 py-1 text-sm font-semibold"
            style={{ color: "var(--mf-sidebar-active-text)" }}
          >
            <span
              className="flex h-6 w-6 items-center justify-center text-[11px] font-bold"
              style={{
                background: "var(--mf-primary)",
                color: "var(--mf-primary-fg)",
                borderRadius: "var(--mf-radius)",
              }}
            >
              M
            </span>
            {appName}
          </div>
          <nav className="space-y-0.5">
            {NAV.map((item) => (
              <span
                key={item.label}
                className="flex items-center gap-2 px-2.5 py-2 text-[12px]"
                style={{
                  borderRadius: "var(--mf-radius)",
                  background: item.active ? "var(--mf-sidebar-active-bg)" : "transparent",
                  color: item.active ? "var(--mf-sidebar-active-text)" : "var(--mf-sidebar-text)",
                }}
              >
                <item.icon
                  className="h-3.5 w-3.5"
                  style={{ color: item.active ? "var(--mf-sidebar-active-icon)" : "var(--mf-sidebar-icon)" }}
                />
                {item.label}
              </span>
            ))}
          </nav>
          <div
            className="mt-auto flex items-center gap-2 p-2 text-[11px]"
            style={{
              border: "1px solid var(--mf-sidebar-border)",
              borderRadius: "var(--mf-radius)",
              color: "var(--mf-sidebar-text)",
            }}
          >
            <span
              className="flex h-6 w-6 items-center justify-center text-[10px]"
              style={{ background: "var(--mf-sidebar-hover)", color: "var(--mf-sidebar-hover-text)", borderRadius: 999 }}
            >
              CD
            </span>
            Café Dar · Pro
          </div>
        </aside>

        {/* main */}
        <div className="min-w-0 flex-1">
          <header
            className="flex items-center gap-2 px-4 py-3"
            style={{
              background: "var(--mf-header-bg)",
              borderBottom: "1px solid var(--mf-header-border)",
            }}
          >
            <div
              className="flex h-8 flex-1 items-center gap-2 px-2.5 text-[11px]"
              style={{
                background: "var(--mf-search-bg)",
                border: "1px solid var(--mf-input-border)",
                borderRadius: "var(--mf-radius)",
                color: "var(--mf-input-placeholder)",
              }}
            >
              <Search className="h-3.5 w-3.5" />
              Rechercher un plat…
            </div>
            <Bell className="h-4 w-4" style={{ color: "var(--mf-header-icon)" }} />
            <Settings className="h-4 w-4" style={{ color: "var(--mf-header-icon)" }} />
            <span className="text-[11px] font-medium" style={{ color: "var(--mf-header-text)" }}>
              Café Dar
            </span>
          </header>

          <div className="space-y-3 p-4" style={{ background: "var(--mf-content-bg)" }}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold" style={{ color: "var(--mf-heading)" }}>
                  Tableau de bord
                </p>
                <p className="text-[11px]" style={{ color: "var(--mf-text-muted)" }}>
                  Vue d&apos;ensemble des 30 derniers jours
                </p>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  className="px-3 text-[11px] font-medium"
                  style={{
                    background: "var(--mf-btn-secondary-bg)",
                    color: "var(--mf-btn-secondary-text)",
                    borderRadius: "var(--mf-btn-radius)",
                    height: "calc(var(--mf-btn-height) * 0.8)",
                  }}
                >
                  Exporter
                </button>
                <button
                  type="button"
                  className="px-3 text-[11px] font-medium"
                  style={{
                    background: "var(--mf-btn-primary-bg)",
                    color: "var(--mf-btn-primary-text)",
                    borderRadius: "var(--mf-btn-radius)",
                    height: "calc(var(--mf-btn-height) * 0.8)",
                  }}
                >
                  Ajouter un produit
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="p-3"
                  style={{
                    background: "var(--mf-card)",
                    border: "1px solid var(--mf-card-border)",
                    borderRadius: "var(--mf-card-radius)",
                    boxShadow: "var(--mf-card-shadow)",
                  }}
                >
                  <p className="text-[10px] uppercase tracking-wide" style={{ color: "var(--mf-text-muted)" }}>
                    {stat.label}
                  </p>
                  <p className="mt-1 text-lg font-semibold" style={{ color: "var(--mf-heading)" }}>
                    {stat.value}
                  </p>
                  <p className="text-[10px] font-medium" style={{ color: "var(--mf-success)" }}>
                    {stat.delta}
                  </p>
                </div>
              ))}
            </div>

            <div
              className="p-3"
              style={{
                background: "var(--mf-card)",
                border: "1px solid var(--mf-card-border)",
                borderRadius: "var(--mf-card-radius)",
                boxShadow: "var(--mf-card-shadow)",
              }}
            >
              <p className="mb-2 text-[11px] font-medium" style={{ color: "var(--mf-heading)" }}>
                Scans du QR code
              </p>
              <div className="flex h-24 items-end gap-1.5">
                {CHART.map((value, i) => (
                  <span
                    key={i}
                    className="flex-1"
                    style={{
                      height: `${(value / max) * 100}%`,
                      background: i % 4 === 3 ? "var(--mf-chart-secondary)" : "var(--mf-chart-primary)",
                      borderRadius: "4px 4px 0 0",
                    }}
                  />
                ))}
              </div>
              <div className="mt-1.5 h-px" style={{ background: "var(--mf-chart-grid)" }} />
              <div className="mt-1 flex justify-between text-[9px]" style={{ color: "var(--mf-chart-axis)" }}>
                <span>1 août</span>
                <span>15 août</span>
                <span>30 août</span>
              </div>
            </div>

            <div
              style={{
                background: "var(--mf-card)",
                border: "1px solid var(--mf-card-border)",
                borderRadius: "var(--mf-card-radius)",
                boxShadow: "var(--mf-card-shadow)",
                overflow: "hidden",
              }}
            >
              <p className="px-3 py-2 text-[11px] font-medium" style={{ color: "var(--mf-heading)" }}>
                Commandes récentes
              </p>
              {ORDERS.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center gap-2 px-3 py-2 text-[11px]"
                  style={{ borderTop: "1px solid var(--mf-divider)" }}
                >
                  <span style={{ color: "var(--mf-text-secondary)" }}>{order.id}</span>
                  <span style={{ color: "var(--mf-text)" }}>{order.name}</span>
                  <span className="ml-auto font-medium" style={{ color: "var(--mf-heading)" }}>
                    {order.total}
                  </span>
                  <span
                    className="px-2 py-0.5 text-[10px] font-medium"
                    style={{
                      borderRadius: 999,
                      color: `var(--mf-status-${order.status})`,
                      background: statusBackground(order.status),
                    }}
                  >
                    {order.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div
                className="p-3 text-[11px]"
                style={{
                  background: "var(--mf-warning-bg)",
                  color: "var(--mf-warning)",
                  borderRadius: "var(--mf-radius)",
                }}
              >
                Votre plan Free atteint 18/20 produits.
              </div>
              <div
                className="p-3 text-[11px]"
                style={{
                  background: "var(--mf-info-bg)",
                  color: "var(--mf-info)",
                  borderRadius: "var(--mf-radius)",
                }}
              >
                MenuFlow v2 est disponible.
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                readOnly
                value="Tajine de poulet"
                className="h-8 px-2.5 text-[11px] outline-none"
                style={{
                  background: "var(--mf-input-bg)",
                  color: "var(--mf-input-text)",
                  border: "1px solid var(--mf-input-border)",
                  borderRadius: "var(--mf-radius)",
                }}
              />
              <span className="text-[11px] underline" style={{ color: "var(--mf-link)" }}>
                Voir le menu public
              </span>
              <span
                className="px-2 py-0.5 text-[10px] font-medium"
                style={{ background: "var(--mf-error-bg)", color: "var(--mf-error)", borderRadius: 999 }}
              >
                Erreur
              </span>
              <span
                className="px-2 py-0.5 text-[10px] font-medium"
                style={{ background: "var(--mf-success-bg)", color: "var(--mf-success)", borderRadius: 999 }}
              >
                Publié
              </span>
              <span className="text-[11px]" style={{ color: "var(--mf-text-disabled)" }}>
                Désactivé
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function statusBackground(status: string) {
  if (status === "completed") return "var(--mf-success-bg)";
  if (status === "pending") return "var(--mf-warning-bg)";
  if (status === "cancelled") return "var(--mf-error-bg)";
  return "var(--mf-info-bg)";
}
