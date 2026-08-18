import type { Locale } from "@/lib/i18n-locales";

export type SettingValueType = "string" | "number" | "boolean" | "json";

export type PlatformSettingDef = {
  key: string;
  category: string;
  valueType: SettingValueType;
  defaultValue: string | number | boolean | Record<string, unknown>;
  description: string;
};

/** Registered safe app routes for navigation management. */
export const REGISTERED_ROUTES = [
  { href: "/dashboard", icon: "LayoutDashboard", labelKey: "nav.dashboard" },
  { href: "/restaurant", icon: "Store", labelKey: "nav.restaurant" },
  { href: "/menu", icon: "UtensilsCrossed", labelKey: "nav.menu" },
  { href: "/orders", icon: "ShoppingBag", labelKey: "nav.orders" },
  { href: "/qr-code", icon: "QrCode", labelKey: "nav.qrCode" },
  { href: "/customers", icon: "Users", labelKey: "nav.customers" },
  { href: "/analytics", icon: "BarChart3", labelKey: "nav.analytics" },
  { href: "/settings", icon: "Settings", labelKey: "nav.settings" },
  { href: "/subscription", icon: "CreditCard", labelKey: "nav.subscription" },
] as const;

export const FEATURE_FLAG_DEFAULTS: {
  key: string;
  name: string;
  description: string;
  enabled: boolean;
  beta?: boolean;
  comingSoon?: boolean;
  requiredPlan?: string | null;
  category: string;
}[] = [
  { key: "feature.whatsapp_orders", name: "WhatsApp Orders", description: "Allow ordering via WhatsApp", enabled: true, requiredPlan: "PRO", category: "orders" },
  { key: "feature.qr_codes", name: "QR Codes", description: "QR code generation and download", enabled: true, category: "qr" },
  { key: "feature.analytics", name: "Analytics", description: "Dashboard and analytics charts", enabled: true, requiredPlan: "PRO", category: "analytics" },
  { key: "feature.customers", name: "Customers", description: "Customer database", enabled: true, requiredPlan: "PRO", category: "customers" },
  { key: "feature.orders", name: "Orders", description: "Order management", enabled: true, requiredPlan: "PRO", category: "orders" },
  { key: "feature.advanced_analytics", name: "Advanced Analytics", description: "Extra analytics for Business", enabled: true, requiredPlan: "BUSINESS", category: "analytics" },
  { key: "feature.multi_staff", name: "Multiple Staff", description: "Multiple team accounts", enabled: true, requiredPlan: "PRO", category: "team" },
  { key: "feature.custom_branding", name: "Custom Branding", description: "Restaurant branding customization", enabled: true, requiredPlan: "PRO", category: "branding" },
  { key: "feature.restaurant_orders", name: "Restaurant Orders", description: "Kitchen order board", enabled: true, category: "orders" },
  { key: "feature.google_login", name: "Google Login", description: "OAuth sign-in with Google", enabled: true, category: "auth" },
];

export const DASHBOARD_WIDGET_DEFAULTS = [
  { key: "scans", name: "Scans", position: 0 },
  { key: "orders", name: "Orders", position: 1 },
  { key: "products", name: "Products", position: 2 },
  { key: "views", name: "Menu views", position: 3 },
  { key: "chart", name: "Scans chart", position: 4 },
  { key: "topProducts", name: "Top products", position: 5 },
  { key: "recentOrders", name: "Recent orders", position: 6 },
  { key: "subscription", name: "Subscription", position: 7 },
];

export const PLATFORM_SETTING_DEFAULTS: PlatformSettingDef[] = [
  // General
  { key: "general.appName", category: "general", valueType: "string", defaultValue: "MenuFlow", description: "Application name" },
  { key: "general.appDescription", category: "general", valueType: "string", defaultValue: "Menu digital & commandes WhatsApp", description: "Application description" },
  { key: "general.appUrl", category: "general", valueType: "string", defaultValue: "http://localhost:3000", description: "Public application URL" },
  { key: "general.defaultLanguage", category: "general", valueType: "string", defaultValue: "fr", description: "Default language (fr|en|ar)" },
  { key: "general.defaultCurrency", category: "general", valueType: "string", defaultValue: "MAD", description: "Default currency code" },
  { key: "general.timezone", category: "general", valueType: "string", defaultValue: "Africa/Casablanca", description: "Default timezone" },
  { key: "general.supportEmail", category: "general", valueType: "string", defaultValue: "support@menuflow.app", description: "Support email" },
  { key: "general.supportPhone", category: "general", valueType: "string", defaultValue: "+212600000000", description: "Support phone" },
  { key: "general.supportWhatsApp", category: "general", valueType: "string", defaultValue: "+212600000000", description: "Support WhatsApp" },

  // Branding
  { key: "branding.primaryColor", category: "branding", valueType: "string", defaultValue: "#E53935", description: "Primary brand color" },
  { key: "branding.secondaryColor", category: "branding", valueType: "string", defaultValue: "#0F172A", description: "Secondary / navy color" },
  { key: "branding.backgroundColor", category: "branding", valueType: "string", defaultValue: "#F8FAFC", description: "App background" },
  { key: "branding.textColor", category: "branding", valueType: "string", defaultValue: "#0F172A", description: "Default text color" },
  { key: "branding.borderRadius", category: "branding", valueType: "string", defaultValue: "12px", description: "Default border radius" },
  { key: "branding.logoUrl", category: "branding", valueType: "string", defaultValue: "/brand/menuflow-lockup.png", description: "Logo URL" },
  { key: "branding.markUrl", category: "branding", valueType: "string", defaultValue: "/brand/menuflow-mark.png", description: "Mark / favicon source" },
  { key: "branding.buttonStyle", category: "branding", valueType: "string", defaultValue: "solid", description: "solid | outline" },

  // Public menu
  { key: "publicMenu.showPoweredBy", category: "publicMenu", valueType: "boolean", defaultValue: true, description: "Show Powered by MenuFlow" },
  { key: "publicMenu.allowSearch", category: "publicMenu", valueType: "boolean", defaultValue: true, description: "Allow dish search" },
  { key: "publicMenu.allowCart", category: "publicMenu", valueType: "boolean", defaultValue: true, description: "Allow cart" },
  { key: "publicMenu.allowWhatsAppOrdering", category: "publicMenu", valueType: "boolean", defaultValue: true, description: "Allow WhatsApp ordering" },
  { key: "publicMenu.showAddress", category: "publicMenu", valueType: "boolean", defaultValue: true, description: "Show restaurant address" },
  { key: "publicMenu.showPhone", category: "publicMenu", valueType: "boolean", defaultValue: true, description: "Show restaurant phone" },
  { key: "publicMenu.showOpeningHours", category: "publicMenu", valueType: "boolean", defaultValue: true, description: "Show opening hours" },
  { key: "publicMenu.showProductImages", category: "publicMenu", valueType: "boolean", defaultValue: true, description: "Show product images" },

  // WhatsApp
  { key: "whatsapp.enabled", category: "whatsapp", valueType: "boolean", defaultValue: true, description: "WhatsApp ordering enabled" },
  { key: "whatsapp.defaultCountryCode", category: "whatsapp", valueType: "string", defaultValue: "212", description: "Default country code" },
  { key: "whatsapp.askCustomerName", category: "whatsapp", valueType: "boolean", defaultValue: true, description: "Ask for customer name" },
  { key: "whatsapp.askTableNumber", category: "whatsapp", valueType: "boolean", defaultValue: true, description: "Ask for table number" },
  { key: "whatsapp.askNotes", category: "whatsapp", valueType: "boolean", defaultValue: true, description: "Ask for notes" },
  { key: "whatsapp.showCustomerPhone", category: "whatsapp", valueType: "boolean", defaultValue: true, description: "Include customer phone in message" },
  {
    key: "whatsapp.orderTemplate",
    category: "whatsapp",
    valueType: "string",
    defaultValue:
      "Bonjour, je souhaite commander chez {restaurantName}:\n\n{items}\n\nTotal: {total}\nNom: {customerName}\nTable: {tableNumber}\nNote: {note}",
    description: "Order message template",
  },

  // QR
  { key: "qr.enabled", category: "qr", valueType: "boolean", defaultValue: true, description: "QR codes enabled" },
  { key: "qr.logoInside", category: "qr", valueType: "boolean", defaultValue: true, description: "Embed logo in QR" },
  { key: "qr.defaultColor", category: "qr", valueType: "string", defaultValue: "#0F172A", description: "Default QR color" },
  { key: "qr.defaultBackground", category: "qr", valueType: "string", defaultValue: "#FFFFFF", description: "Default QR background" },
  { key: "qr.errorCorrection", category: "qr", valueType: "string", defaultValue: "M", description: "L|M|Q|H" },
  { key: "qr.defaultSize", category: "qr", valueType: "number", defaultValue: 512, description: "Default size px" },

  // Analytics
  { key: "analytics.trackQrScans", category: "analytics", valueType: "boolean", defaultValue: true, description: "Track QR scans" },
  { key: "analytics.trackMenuViews", category: "analytics", valueType: "boolean", defaultValue: true, description: "Track menu views" },
  { key: "analytics.trackProductViews", category: "analytics", valueType: "boolean", defaultValue: true, description: "Track product views" },
  { key: "analytics.trackCart", category: "analytics", valueType: "boolean", defaultValue: true, description: "Track cart creation" },
  { key: "analytics.trackOrders", category: "analytics", valueType: "boolean", defaultValue: true, description: "Track orders" },

  // Notifications
  { key: "notifications.emailEnabled", category: "notifications", valueType: "boolean", defaultValue: true, description: "Email notifications" },
  { key: "notifications.newOrders", category: "notifications", valueType: "boolean", defaultValue: true, description: "New order emails" },
  { key: "notifications.subscription", category: "notifications", valueType: "boolean", defaultValue: true, description: "Subscription emails" },
  { key: "notifications.system", category: "notifications", valueType: "boolean", defaultValue: true, description: "System notifications" },

  // Languages
  { key: "languages.fr", category: "languages", valueType: "boolean", defaultValue: true, description: "French enabled" },
  { key: "languages.en", category: "languages", valueType: "boolean", defaultValue: true, description: "English enabled" },
  { key: "languages.ar", category: "languages", valueType: "boolean", defaultValue: true, description: "Arabic enabled" },
  { key: "languages.darija", category: "languages", valueType: "boolean", defaultValue: true, description: "Moroccan Darija enabled" },
  { key: "languages.default", category: "languages", valueType: "string", defaultValue: "fr", description: "Default language" },
  { key: "languages.fallback", category: "languages", valueType: "string", defaultValue: "fr", description: "Fallback language" },
  { key: "languages.darijaDirection", category: "languages", valueType: "string", defaultValue: "rtl", description: "Darija text direction (rtl|ltr)" },

  // Registration / security
  { key: "registration.allowNew", category: "security", valueType: "boolean", defaultValue: true, description: "Allow new registrations" },
  { key: "registration.requireEmailVerification", category: "security", valueType: "boolean", defaultValue: false, description: "Require email verification" },
  { key: "registration.allowGoogleLogin", category: "security", valueType: "boolean", defaultValue: true, description: "Allow Google login" },
  { key: "registration.allowRestaurantCreation", category: "security", valueType: "boolean", defaultValue: true, description: "Allow restaurant creation on signup" },
  { key: "registration.disabledMessage", category: "security", valueType: "string", defaultValue: "Les inscriptions sont temporairement fermées.", description: "Message when registration is off" },

  // Maintenance
  { key: "maintenance.enabled", category: "maintenance", valueType: "boolean", defaultValue: false, description: "Maintenance mode" },
  { key: "maintenance.title", category: "maintenance", valueType: "string", defaultValue: "MenuFlow revient bientôt", description: "Maintenance title" },
  { key: "maintenance.description", category: "maintenance", valueType: "string", defaultValue: "Une courte maintenance est en cours pour améliorer votre expérience.", description: "Maintenance description" },
  { key: "maintenance.estimatedReturn", category: "maintenance", valueType: "string", defaultValue: "Nous serons de retour très bientôt.", description: "Estimated return message" },
  { key: "maintenance.showLogo", category: "maintenance", valueType: "boolean", defaultValue: true, description: "Show logo on maintenance page" },
  { key: "maintenance.allowAdminAccess", category: "maintenance", valueType: "boolean", defaultValue: true, description: "Allow admin access during maintenance" },

  // Billing
  { key: "billing.gracePeriodDays", category: "billing", valueType: "number", defaultValue: 7, description: "Days of access after a failed payment before features expire" },
  { key: "billing.trialEnabled", category: "billing", valueType: "boolean", defaultValue: false, description: "Assign a trial plan to new restaurants" },
  { key: "billing.trialDurationDays", category: "billing", valueType: "number", defaultValue: 7, description: "Trial length in days" },
  { key: "billing.trialPlan", category: "billing", valueType: "string", defaultValue: "PRO", description: "Plan key used during trial" },
];

export function serializeSettingValue(
  valueType: SettingValueType,
  value: string | number | boolean | Record<string, unknown>,
): string {
  if (valueType === "json") return JSON.stringify(value);
  if (valueType === "boolean") return value ? "true" : "false";
  return String(value);
}

export function parseSettingValue(valueType: SettingValueType, raw: string) {
  if (valueType === "boolean") return raw === "true" || raw === "1";
  if (valueType === "number") return Number(raw);
  if (valueType === "json") {
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      return null;
    }
  }
  return raw;
}

export const CONTROL_CENTER_SECTIONS = [
  { id: "general", label: "General", href: "/admin/control-center?section=general" },
  { id: "branding", label: "Branding", href: "/admin/control-center/branding" },
  { id: "theme", label: "Theme", href: "/admin/control-center/theme" },
  { id: "content", label: "Content", href: "/admin/content" },
  { id: "navigation", label: "Navigation", href: "/admin/control-center/navigation" },
  { id: "features", label: "Features", href: "/admin/control-center/features" },
  { id: "plans", label: "Plans & Pricing", href: "/admin/plans" },
  { id: "subscriptions", label: "Subscriptions", href: "/admin/subscriptions" },
  { id: "billing", label: "Billing", href: "/admin/control-center?section=billing" },
  { id: "limits", label: "Limits", href: "/admin/control-center?section=limits" },
  { id: "publicMenu", label: "Public Menu", href: "/admin/control-center?section=publicMenu" },
  { id: "orders", label: "Orders", href: "/admin/control-center?section=orders" },
  { id: "whatsapp", label: "WhatsApp", href: "/admin/control-center?section=whatsapp" },
  { id: "qr", label: "QR Code", href: "/admin/control-center?section=qr" },
  { id: "analytics", label: "Analytics", href: "/admin/control-center?section=analytics" },
  { id: "notifications", label: "Notifications", href: "/admin/control-center/notifications" },
  { id: "emails", label: "Emails", href: "/admin/content?category=emails" },
  { id: "languages", label: "Languages", href: "/admin/control-center/languages" },
  { id: "security", label: "Security", href: "/admin/control-center?section=security" },
  { id: "maintenance", label: "Maintenance", href: "/admin/control-center/maintenance" },
  { id: "announcements", label: "Announcements", href: "/admin/control-center/announcements" },
  { id: "system", label: "System", href: "/admin/control-center?section=system" },
  { id: "audit", label: "Audit Logs", href: "/admin/audit-logs" },
] as const;

export type EnabledLocale = Locale;
