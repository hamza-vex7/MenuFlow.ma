/**
 * Dashboard theme token schema.
 *
 * Every configurable dashboard color lives here as a semantic token. Tokens are
 * rendered as CSS custom properties (`--mf-*`) so the whole dashboard restyles
 * from the database without a redeploy.
 *
 * Only tokens declared in THEME_TOKENS can be stored or rendered: unknown keys
 * are dropped on save, which keeps arbitrary CSS out of the stylesheet.
 */

export type TokenKind = "color" | "length" | "shadow";

export type ThemeTokenDef = {
  /** Token key used in the stored JSON, e.g. `primary`. */
  key: string;
  /** CSS custom property emitted for this token, e.g. `--mf-primary`. */
  cssVar: string;
  label: string;
  group: ThemeGroupId;
  kind: TokenKind;
  /** Light-mode default. */
  light: string;
  /** Dark-mode default. */
  dark: string;
  /** Optional contrast pairing: this token is text drawn on `contrastAgainst`. */
  contrastAgainst?: string;
  /** For length tokens: allowed values (prevents arbitrary CSS). */
  options?: string[];
  hint?: string;
};

export type ThemeGroupId =
  | "brand"
  | "dashboard"
  | "typography"
  | "borders"
  | "buttons"
  | "forms"
  | "cards"
  | "navigation"
  | "header"
  | "status"
  | "charts"
  | "shape";

export const THEME_GROUPS: { id: ThemeGroupId; label: string; description: string }[] = [
  { id: "brand", label: "Marque", description: "Couleurs principales de la plateforme" },
  { id: "dashboard", label: "Surfaces", description: "Arrière-plans du tableau de bord" },
  { id: "typography", label: "Typographie", description: "Couleurs de texte et liens" },
  { id: "borders", label: "Bordures", description: "Bordures, séparateurs et focus" },
  { id: "buttons", label: "Boutons", description: "Boutons primaires, secondaires, danger" },
  { id: "forms", label: "Formulaires", description: "Champs de saisie" },
  { id: "cards", label: "Cartes", description: "Cartes et panneaux" },
  { id: "navigation", label: "Sidebar", description: "Navigation latérale" },
  { id: "header", label: "Header", description: "Barre supérieure" },
  { id: "status", label: "Statuts", description: "Succès, alerte, erreur, commandes" },
  { id: "charts", label: "Graphiques", description: "Couleurs des graphiques" },
  { id: "shape", label: "Formes", description: "Rayons, largeurs, hauteurs" },
];

const RADIUS_OPTIONS = ["0px", "4px", "8px", "12px", "16px", "20px", "24px"];

export const THEME_TOKENS: ThemeTokenDef[] = [
  // ---------------------------------------------------------------- brand
  { key: "primary", cssVar: "--mf-primary", label: "Primaire", group: "brand", kind: "color", light: "#E53935", dark: "#F05350" },
  { key: "primaryHover", cssVar: "--mf-primary-hover", label: "Primaire survol", group: "brand", kind: "color", light: "#C62828", dark: "#E53935" },
  { key: "primaryActive", cssVar: "--mf-primary-active", label: "Primaire actif", group: "brand", kind: "color", light: "#B71C1C", dark: "#C62828" },
  { key: "primaryForeground", cssVar: "--mf-primary-fg", label: "Texte sur primaire", group: "brand", kind: "color", light: "#FFFFFF", dark: "#FFFFFF", contrastAgainst: "primary" },
  { key: "secondary", cssVar: "--mf-secondary", label: "Secondaire", group: "brand", kind: "color", light: "#0F172A", dark: "#E2E8F0" },
  { key: "accent", cssVar: "--mf-accent", label: "Accent", group: "brand", kind: "color", light: "#2563EB", dark: "#60A5FA" },

  // ------------------------------------------------------------ dashboard
  { key: "background", cssVar: "--mf-bg", label: "Fond tableau de bord", group: "dashboard", kind: "color", light: "#F8FAFC", dark: "#020617" },
  { key: "contentBackground", cssVar: "--mf-content-bg", label: "Fond du contenu", group: "dashboard", kind: "color", light: "#F8FAFC", dark: "#020617" },
  { key: "surface", cssVar: "--mf-surface", label: "Surface douce", group: "dashboard", kind: "color", light: "#F1F5F9", dark: "#0F172A" },
  { key: "surfaceHover", cssVar: "--mf-surface-hover", label: "Surface survol", group: "dashboard", kind: "color", light: "#E2E8F0", dark: "#1E293B" },
  { key: "overlay", cssVar: "--mf-overlay", label: "Voile modale", group: "dashboard", kind: "color", light: "rgba(15,23,42,0.50)", dark: "rgba(2,6,23,0.70)" },

  // ----------------------------------------------------------- typography
  { key: "heading", cssVar: "--mf-heading", label: "Titres", group: "typography", kind: "color", light: "#0F172A", dark: "#F8FAFC", contrastAgainst: "card" },
  { key: "text", cssVar: "--mf-text", label: "Texte", group: "typography", kind: "color", light: "#1E293B", dark: "#E2E8F0", contrastAgainst: "card" },
  { key: "textSecondary", cssVar: "--mf-text-secondary", label: "Texte secondaire", group: "typography", kind: "color", light: "#475569", dark: "#CBD5E1", contrastAgainst: "card" },
  { key: "textMuted", cssVar: "--mf-text-muted", label: "Texte discret", group: "typography", kind: "color", light: "#64748B", dark: "#94A3B8", contrastAgainst: "card" },
  { key: "textDisabled", cssVar: "--mf-text-disabled", label: "Texte désactivé", group: "typography", kind: "color", light: "#94A3B8", dark: "#64748B" },
  { key: "link", cssVar: "--mf-link", label: "Lien", group: "typography", kind: "color", light: "#E53935", dark: "#F05350", contrastAgainst: "card" },
  { key: "linkHover", cssVar: "--mf-link-hover", label: "Lien survol", group: "typography", kind: "color", light: "#C62828", dark: "#E53935" },

  // -------------------------------------------------------------- borders
  { key: "border", cssVar: "--mf-border", label: "Bordure", group: "borders", kind: "color", light: "#E2E8F0", dark: "#1E293B" },
  { key: "borderHover", cssVar: "--mf-border-hover", label: "Bordure survol", group: "borders", kind: "color", light: "#CBD5E1", dark: "#334155" },
  { key: "divider", cssVar: "--mf-divider", label: "Séparateur", group: "borders", kind: "color", light: "#F1F5F9", dark: "#1E293B" },
  { key: "focusRing", cssVar: "--mf-focus-ring", label: "Anneau de focus", group: "borders", kind: "color", light: "#E53935", dark: "#F05350" },

  // -------------------------------------------------------------- buttons
  { key: "btnPrimaryBg", cssVar: "--mf-btn-primary-bg", label: "Bouton primaire", group: "buttons", kind: "color", light: "#E53935", dark: "#E53935" },
  { key: "btnPrimaryHover", cssVar: "--mf-btn-primary-hover", label: "Bouton primaire survol", group: "buttons", kind: "color", light: "#C62828", dark: "#F05350" },
  { key: "btnPrimaryText", cssVar: "--mf-btn-primary-text", label: "Texte bouton primaire", group: "buttons", kind: "color", light: "#FFFFFF", dark: "#FFFFFF", contrastAgainst: "btnPrimaryBg" },
  { key: "btnSecondaryBg", cssVar: "--mf-btn-secondary-bg", label: "Bouton secondaire", group: "buttons", kind: "color", light: "#F1F5F9", dark: "#1E293B" },
  { key: "btnSecondaryHover", cssVar: "--mf-btn-secondary-hover", label: "Bouton secondaire survol", group: "buttons", kind: "color", light: "#E2E8F0", dark: "#334155" },
  { key: "btnSecondaryText", cssVar: "--mf-btn-secondary-text", label: "Texte bouton secondaire", group: "buttons", kind: "color", light: "#0F172A", dark: "#F1F5F9", contrastAgainst: "btnSecondaryBg" },
  { key: "btnDangerBg", cssVar: "--mf-btn-danger-bg", label: "Bouton danger", group: "buttons", kind: "color", light: "#DC2626", dark: "#DC2626" },
  { key: "btnDangerHover", cssVar: "--mf-btn-danger-hover", label: "Bouton danger survol", group: "buttons", kind: "color", light: "#B91C1C", dark: "#EF4444" },
  { key: "btnDangerText", cssVar: "--mf-btn-danger-text", label: "Texte bouton danger", group: "buttons", kind: "color", light: "#FFFFFF", dark: "#FFFFFF", contrastAgainst: "btnDangerBg" },

  // ---------------------------------------------------------------- forms
  { key: "inputBg", cssVar: "--mf-input-bg", label: "Fond du champ", group: "forms", kind: "color", light: "#FFFFFF", dark: "#0F172A" },
  { key: "inputText", cssVar: "--mf-input-text", label: "Texte du champ", group: "forms", kind: "color", light: "#0F172A", dark: "#F1F5F9", contrastAgainst: "inputBg" },
  { key: "inputPlaceholder", cssVar: "--mf-input-placeholder", label: "Placeholder", group: "forms", kind: "color", light: "#94A3B8", dark: "#64748B" },
  { key: "inputBorder", cssVar: "--mf-input-border", label: "Bordure du champ", group: "forms", kind: "color", light: "#E2E8F0", dark: "#1E293B" },
  { key: "inputFocus", cssVar: "--mf-input-focus", label: "Bordure focus", group: "forms", kind: "color", light: "#E53935", dark: "#F05350" },

  // ---------------------------------------------------------------- cards
  { key: "card", cssVar: "--mf-card", label: "Fond de carte", group: "cards", kind: "color", light: "#FFFFFF", dark: "#0F172A" },
  { key: "cardHover", cssVar: "--mf-card-hover", label: "Carte survol", group: "cards", kind: "color", light: "#F8FAFC", dark: "#1E293B" },
  { key: "cardBorder", cssVar: "--mf-card-border", label: "Bordure de carte", group: "cards", kind: "color", light: "#E2E8F0", dark: "#1E293B" },
  {
    key: "cardShadow",
    cssVar: "--mf-card-shadow",
    label: "Ombre de carte",
    group: "cards",
    kind: "shadow",
    light: "0 1px 2px 0 rgba(15,23,42,0.05)",
    dark: "0 1px 2px 0 rgba(0,0,0,0.40)",
    options: [
      "none",
      "0 1px 2px 0 rgba(15,23,42,0.05)",
      "0 1px 2px 0 rgba(0,0,0,0.40)",
      "0 4px 12px -2px rgba(15,23,42,0.10)",
      "0 12px 32px -8px rgba(15,23,42,0.18)",
    ],
  },

  // ----------------------------------------------------------- navigation
  { key: "sidebarBg", cssVar: "--mf-sidebar-bg", label: "Fond sidebar", group: "navigation", kind: "color", light: "#0F172A", dark: "#020617" },
  { key: "sidebarText", cssVar: "--mf-sidebar-text", label: "Texte sidebar", group: "navigation", kind: "color", light: "#94A3B8", dark: "#94A3B8", contrastAgainst: "sidebarBg" },
  { key: "sidebarIcon", cssVar: "--mf-sidebar-icon", label: "Icône sidebar", group: "navigation", kind: "color", light: "#94A3B8", dark: "#94A3B8" },
  { key: "sidebarHover", cssVar: "--mf-sidebar-hover", label: "Sidebar survol", group: "navigation", kind: "color", light: "rgba(255,255,255,0.07)", dark: "rgba(255,255,255,0.07)" },
  { key: "sidebarHoverText", cssVar: "--mf-sidebar-hover-text", label: "Texte survol sidebar", group: "navigation", kind: "color", light: "#FFFFFF", dark: "#FFFFFF" },
  { key: "sidebarActiveBg", cssVar: "--mf-sidebar-active-bg", label: "Fond actif sidebar", group: "navigation", kind: "color", light: "#E53935", dark: "#E53935" },
  { key: "sidebarActiveText", cssVar: "--mf-sidebar-active-text", label: "Texte actif sidebar", group: "navigation", kind: "color", light: "#FFFFFF", dark: "#FFFFFF", contrastAgainst: "sidebarActiveBg" },
  { key: "sidebarActiveIcon", cssVar: "--mf-sidebar-active-icon", label: "Icône active sidebar", group: "navigation", kind: "color", light: "#FFFFFF", dark: "#FFFFFF" },
  { key: "sidebarBorder", cssVar: "--mf-sidebar-border", label: "Bordure sidebar", group: "navigation", kind: "color", light: "rgba(255,255,255,0.10)", dark: "rgba(255,255,255,0.10)" },

  // --------------------------------------------------------------- header
  { key: "headerBg", cssVar: "--mf-header-bg", label: "Fond header", group: "header", kind: "color", light: "#FFFFFF", dark: "#020617" },
  { key: "headerText", cssVar: "--mf-header-text", label: "Texte header", group: "header", kind: "color", light: "#334155", dark: "#E2E8F0", contrastAgainst: "headerBg" },
  { key: "headerBorder", cssVar: "--mf-header-border", label: "Bordure header", group: "header", kind: "color", light: "#E2E8F0", dark: "#1E293B" },
  { key: "headerIcon", cssVar: "--mf-header-icon", label: "Icônes header", group: "header", kind: "color", light: "#64748B", dark: "#94A3B8" },
  { key: "searchBg", cssVar: "--mf-search-bg", label: "Fond recherche", group: "header", kind: "color", light: "#F8FAFC", dark: "#0F172A" },

  // --------------------------------------------------------------- status
  { key: "success", cssVar: "--mf-success", label: "Succès", group: "status", kind: "color", light: "#059669", dark: "#34D399" },
  { key: "successBg", cssVar: "--mf-success-bg", label: "Fond succès", group: "status", kind: "color", light: "#ECFDF5", dark: "#052E24" },
  { key: "warning", cssVar: "--mf-warning", label: "Alerte", group: "status", kind: "color", light: "#D97706", dark: "#FBBF24" },
  { key: "warningBg", cssVar: "--mf-warning-bg", label: "Fond alerte", group: "status", kind: "color", light: "#FFFBEB", dark: "#3A2606" },
  { key: "error", cssVar: "--mf-error", label: "Erreur", group: "status", kind: "color", light: "#DC2626", dark: "#F87171" },
  { key: "errorBg", cssVar: "--mf-error-bg", label: "Fond erreur", group: "status", kind: "color", light: "#FEF2F2", dark: "#3B0A0A" },
  { key: "info", cssVar: "--mf-info", label: "Info", group: "status", kind: "color", light: "#2563EB", dark: "#60A5FA" },
  { key: "infoBg", cssVar: "--mf-info-bg", label: "Fond info", group: "status", kind: "color", light: "#EFF6FF", dark: "#0B1F3F" },
  { key: "statusPending", cssVar: "--mf-status-pending", label: "Commande en attente", group: "status", kind: "color", light: "#D97706", dark: "#FBBF24" },
  { key: "statusProcessing", cssVar: "--mf-status-processing", label: "Commande en cours", group: "status", kind: "color", light: "#2563EB", dark: "#60A5FA" },
  { key: "statusCompleted", cssVar: "--mf-status-completed", label: "Commande terminée", group: "status", kind: "color", light: "#059669", dark: "#34D399" },
  { key: "statusCancelled", cssVar: "--mf-status-cancelled", label: "Commande annulée", group: "status", kind: "color", light: "#DC2626", dark: "#F87171" },

  // --------------------------------------------------------------- charts
  { key: "chartPrimary", cssVar: "--mf-chart-primary", label: "Graphique primaire", group: "charts", kind: "color", light: "#E53935", dark: "#F05350" },
  { key: "chartSecondary", cssVar: "--mf-chart-secondary", label: "Graphique secondaire", group: "charts", kind: "color", light: "#2563EB", dark: "#60A5FA" },
  { key: "chartGrid", cssVar: "--mf-chart-grid", label: "Grille", group: "charts", kind: "color", light: "#E5E7EB", dark: "#1E293B" },
  { key: "chartAxis", cssVar: "--mf-chart-axis", label: "Axes", group: "charts", kind: "color", light: "#94A3B8", dark: "#64748B" },
  { key: "chartTooltipBg", cssVar: "--mf-chart-tooltip-bg", label: "Fond infobulle", group: "charts", kind: "color", light: "#FFFFFF", dark: "#0F172A" },
  { key: "chartTooltipText", cssVar: "--mf-chart-tooltip-text", label: "Texte infobulle", group: "charts", kind: "color", light: "#111827", dark: "#F8FAFC", contrastAgainst: "chartTooltipBg" },

  // ---------------------------------------------------------------- shape
  { key: "radius", cssVar: "--mf-radius", label: "Rayon global", group: "shape", kind: "length", light: "12px", dark: "12px", options: RADIUS_OPTIONS },
  { key: "cardRadius", cssVar: "--mf-card-radius", label: "Rayon des cartes", group: "shape", kind: "length", light: "16px", dark: "16px", options: RADIUS_OPTIONS },
  { key: "btnRadius", cssVar: "--mf-btn-radius", label: "Rayon des boutons", group: "shape", kind: "length", light: "12px", dark: "12px", options: RADIUS_OPTIONS },
  {
    key: "btnHeight",
    cssVar: "--mf-btn-height",
    label: "Hauteur des boutons",
    group: "shape",
    kind: "length",
    light: "40px",
    dark: "40px",
    options: ["32px", "36px", "40px", "44px", "48px"],
  },
  {
    key: "sidebarWidth",
    cssVar: "--mf-sidebar-width",
    label: "Largeur sidebar",
    group: "shape",
    kind: "length",
    light: "256px",
    dark: "256px",
    options: ["224px", "240px", "256px", "272px", "288px"],
  },
];

export type ThemeTokens = Record<string, string>;
export type ThemeMode = "light" | "dark";

export const TOKEN_BY_KEY = new Map(THEME_TOKENS.map((t) => [t.key, t]));

export function defaultTokens(mode: ThemeMode): ThemeTokens {
  const out: ThemeTokens = {};
  for (const token of THEME_TOKENS) out[token.key] = mode === "dark" ? token.dark : token.light;
  return out;
}

export const DEFAULT_LIGHT_TOKENS = defaultTokens("light");
export const DEFAULT_DARK_TOKENS = defaultTokens("dark");

/* ------------------------------------------------------------------ presets */

export type ThemePreset = {
  slug: string;
  name: string;
  description: string;
  /** Sparse overrides applied on top of the defaults. */
  light: ThemeTokens;
  dark?: ThemeTokens;
};

function brandPreset(
  primary: string,
  hover: string,
  active: string,
  sidebar: string,
  background: string,
  extra: ThemeTokens = {},
): ThemeTokens {
  return {
    primary,
    primaryHover: hover,
    primaryActive: active,
    link: primary,
    linkHover: hover,
    focusRing: primary,
    inputFocus: primary,
    btnPrimaryBg: primary,
    btnPrimaryHover: hover,
    sidebarBg: sidebar,
    sidebarActiveBg: primary,
    background,
    contentBackground: background,
    chartPrimary: primary,
    ...extra,
  };
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    slug: "menuflow-red",
    name: "MenuFlow Red",
    description: "Thème MenuFlow par défaut",
    light: brandPreset("#E53935", "#C62828", "#B71C1C", "#0F172A", "#F8FAFC"),
  },
  {
    slug: "ocean-blue",
    name: "Ocean Blue",
    description: "Bleu profond et sobre",
    light: brandPreset("#2563EB", "#1D4ED8", "#1E3FA8", "#0F172A", "#F8FAFC", {
      accent: "#0EA5E9",
      chartSecondary: "#0EA5E9",
    }),
  },
  {
    slug: "emerald",
    name: "Emerald",
    description: "Vert émeraude naturel",
    light: brandPreset("#059669", "#047857", "#065F46", "#064E3B", "#F8FAFC", {
      accent: "#10B981",
      chartSecondary: "#0EA5E9",
    }),
  },
  {
    slug: "purple",
    name: "Purple",
    description: "Violet moderne",
    light: brandPreset("#7C3AED", "#6D28D9", "#5B21B6", "#1E1B4B", "#F8FAFC", {
      accent: "#A855F7",
      chartSecondary: "#EC4899",
    }),
  },
  {
    slug: "orange",
    name: "Orange",
    description: "Orange chaleureux",
    light: brandPreset("#EA580C", "#C2410C", "#9A3412", "#431407", "#FFF7ED", {
      accent: "#F59E0B",
      surface: "#FFEDD5",
      surfaceHover: "#FED7AA",
      chartSecondary: "#F59E0B",
    }),
  },
];

/* --------------------------------------------------------------- validation */

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const RGB = /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)$/;
const HSL = /^hsla?\(\s*\d{1,3}(?:deg)?\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)$/;

export function isValidColor(value: string): boolean {
  const v = value.trim();
  if (!v || v.length > 40) return false;
  if (v === "transparent") return true;
  return HEX.test(v) || RGB.test(v) || HSL.test(v);
}

export function isValidLength(value: string): boolean {
  return /^(?:0|\d{1,4}(?:\.\d+)?)(?:px|rem)?$/.test(value.trim());
}

/** Shadow values are restricted to the declared option list. */
export function isValidShadow(token: ThemeTokenDef, value: string): boolean {
  return (token.options ?? []).includes(value.trim());
}

export function validateTokenValue(key: string, value: unknown): { ok: boolean; error?: string } {
  const def = TOKEN_BY_KEY.get(key);
  if (!def) return { ok: false, error: `Token inconnu: ${key}` };
  if (typeof value !== "string") return { ok: false, error: `${def.label}: valeur invalide` };
  if (def.kind === "color") {
    return isValidColor(value)
      ? { ok: true }
      : { ok: false, error: `${def.label}: couleur invalide (${value})` };
  }
  if (def.kind === "length") {
    if (def.options && !def.options.includes(value.trim())) {
      return { ok: false, error: `${def.label}: valeur non autorisée (${value})` };
    }
    return isValidLength(value) ? { ok: true } : { ok: false, error: `${def.label}: longueur invalide` };
  }
  return isValidShadow(def, value)
    ? { ok: true }
    : { ok: false, error: `${def.label}: ombre non autorisée` };
}

/** Drops unknown/invalid keys and fills gaps with defaults. */
export function sanitizeTokens(
  input: unknown,
  mode: ThemeMode,
): { tokens: ThemeTokens; errors: string[] } {
  const base = defaultTokens(mode);
  const errors: string[] = [];
  if (!input || typeof input !== "object") return { tokens: base, errors };

  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (!TOKEN_BY_KEY.has(key)) continue;
    const check = validateTokenValue(key, value);
    if (!check.ok) {
      if (check.error) errors.push(check.error);
      continue;
    }
    base[key] = String(value).trim();
  }
  return { tokens: base, errors };
}

/** Applies a sparse preset over mode defaults. */
export function tokensFromPreset(preset: ThemePreset, mode: ThemeMode): ThemeTokens {
  const base = defaultTokens(mode);
  const overrides = mode === "dark" ? (preset.dark ?? darkFromLight(preset.light)) : preset.light;
  return { ...base, ...pickValid(overrides) };
}

function pickValid(tokens: ThemeTokens): ThemeTokens {
  const out: ThemeTokens = {};
  for (const [key, value] of Object.entries(tokens)) {
    if (TOKEN_BY_KEY.has(key) && validateTokenValue(key, value).ok) out[key] = value;
  }
  return out;
}

/** Dark counterpart of a light preset: keep brand hues, skip light surfaces. */
function darkFromLight(light: ThemeTokens): ThemeTokens {
  const surfaceKeys = new Set([
    "background",
    "contentBackground",
    "surface",
    "surfaceHover",
    "card",
    "cardHover",
  ]);
  const out: ThemeTokens = {};
  for (const [key, value] of Object.entries(light)) {
    if (surfaceKeys.has(key)) continue;
    out[key] = value;
  }
  return out;
}

/* ------------------------------------------------------------- css emission */

/** Renders tokens as CSS declarations. Values are pre-validated. */
export function tokensToCssDeclarations(tokens: ThemeTokens): string {
  const parts: string[] = [];
  for (const def of THEME_TOKENS) {
    const raw = tokens[def.key];
    if (typeof raw !== "string") continue;
    if (!validateTokenValue(def.key, raw).ok) continue;
    parts.push(`${def.cssVar}:${raw}`);
  }
  return parts.join(";");
}

/**
 * Full stylesheet for a theme. Legacy aliases keep pre-token components working.
 */
export function themeToCss(light: ThemeTokens, dark: ThemeTokens): string {
  const lightDecls = tokensToCssDeclarations(light);
  const darkDecls = tokensToCssDeclarations(dark);
  return [
    `html:root{${lightDecls};${legacyAliases()}}`,
    `html.dark{${darkDecls};${legacyAliases()}}`,
  ].join("");
}

/** Older variables used across the app, remapped onto the token system. */
function legacyAliases(): string {
  return [
    "--brand:var(--mf-primary)",
    "--brand-dark:var(--mf-primary-hover)",
    "--navy:var(--mf-sidebar-bg)",
    "--background:var(--mf-bg)",
    "--foreground:var(--mf-text)",
    "--card:var(--mf-card)",
    "--border:var(--mf-border)",
    "--muted:var(--mf-text-muted)",
  ].join(";");
}

/* ------------------------------------------------------------ accessibility */

function parseColor(value: string): [number, number, number] | null {
  const v = value.trim();
  if (HEX.test(v)) {
    let hex = v.slice(1);
    if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
    if (hex.length === 8) hex = hex.slice(0, 6);
    const num = Number.parseInt(hex, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  const rgb = v.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  return null;
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: string, b: string): number | null {
  const ca = parseColor(a);
  const cb = parseColor(b);
  if (!ca || !cb) return null;
  const la = relativeLuminance(ca);
  const lb = relativeLuminance(cb);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

export type ContrastIssue = {
  tokenKey: string;
  label: string;
  againstKey: string;
  againstLabel: string;
  ratio: number;
  level: "fail" | "aa-large";
  suggestion: string;
};

/** Returns a readable foreground (black or white) for a background color. */
export function suggestAccessibleColor(background: string): string {
  const rgb = parseColor(background);
  if (!rgb) return "#FFFFFF";
  return relativeLuminance(rgb) > 0.42 ? "#0F172A" : "#FFFFFF";
}

/** Contrast audit over every token declaring a `contrastAgainst` pairing. */
export function auditContrast(tokens: ThemeTokens): ContrastIssue[] {
  const issues: ContrastIssue[] = [];
  for (const def of THEME_TOKENS) {
    if (!def.contrastAgainst) continue;
    const against = TOKEN_BY_KEY.get(def.contrastAgainst);
    if (!against) continue;
    const fg = tokens[def.key];
    const bg = tokens[def.contrastAgainst];
    if (!fg || !bg) continue;
    const ratio = contrastRatio(fg, bg);
    if (ratio == null) continue;
    if (ratio >= 4.5) continue;
    issues.push({
      tokenKey: def.key,
      label: def.label,
      againstKey: def.contrastAgainst,
      againstLabel: against.label,
      ratio: Math.round(ratio * 100) / 100,
      level: ratio >= 3 ? "aa-large" : "fail",
      suggestion: suggestAccessibleColor(bg),
    });
  }
  return issues;
}

export const THEME_TOKEN_KEYS = THEME_TOKENS.map((t) => t.key);
