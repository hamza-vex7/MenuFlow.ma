/**
 * One-off codemod: replaces hardcoded palette classes in dashboard/admin screens
 * with theme-token utilities so the Theme Editor controls them.
 *
 * Public restaurant menus are excluded on purpose: they keep their own
 * per-restaurant branding, independent from the platform dashboard theme.
 *
 * Usage: node scripts/theme-codemod.mjs [--dry]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const DRY = process.argv.includes("--dry");

const INCLUDE_DIRS = [
  "src/app/(app)",
  "src/app/admin",
  "src/app/(auth)",
  "src/app/onboarding",
  "src/app/maintenance",
  "src/app/forbidden",
  "src/components/auth",
  "src/components/brand",
  "src/components/restaurant",
];

const EXCLUDE = [
  "src/app/admin/control-center/theme",
  "src/components/menu",
  "src/components/admin/theme-preview.tsx",
  // The logo is a fixed brand asset: it must not follow theme colors.
  "src/components/brand/logo.tsx",
];

/** Ordered: earlier, more specific rules win. */
const RULES = [
  // ---- brand hexes
  [/bg-\[#E53935\]/g, "bg-primary"],
  [/hover:bg-\[#c62828\]/gi, "hover:bg-primary-hover"],
  [/bg-\[#c62828\]/gi, "bg-primary-hover"],
  [/text-\[#E53935\]/g, "text-primary"],
  [/border-\[#E53935\]/g, "border-primary"],
  [/ring-\[#E53935\]/g, "ring-focus"],
  [/shadow-\[#E53935\]/g, "shadow-primary"],
  [/bg-\[#0F172A\]/gi, "bg-sidebar"],
  [/text-\[#0F172A\]/gi, "text-heading"],
  [/border-\[#0F172A\]/gi, "border-line"],
  [/bg-\[#F8FAFC\]/gi, "bg-background"],
  [/bg-\[#FFFFFF\]/gi, "bg-card"],

  // ---- hover/group states (before the generic colour rules)
  [/hover:bg-white\b/g, "hover:bg-card"],
  [/hover:bg-slate-50\b/g, "hover:bg-card-hover"],
  [/hover:bg-slate-100\b/g, "hover:bg-surface"],
  [/hover:bg-slate-200\b/g, "hover:bg-surface-hover"],
  [/hover:bg-red-50\b/g, "hover:bg-danger-bg"],
  [/hover:text-slate-900\b/g, "hover:text-heading"],
  [/hover:text-slate-700\b/g, "hover:text-secondary-text"],
  [/hover:text-slate-600\b/g, "hover:text-secondary-text"],
  [/hover:text-\[#c62828\]/gi, "hover:text-primary-hover"],
  [/hover:border-slate-300\b/g, "hover:border-line-hover"],
  [/hover:border-slate-200\b/g, "hover:border-line"],
  [/placeholder:text-slate-400\b/g, "placeholder:text-muted"],

  // ---- text
  [/text-slate-950\b/g, "text-heading"],
  [/text-slate-900\b/g, "text-heading"],
  [/text-slate-800\b/g, "text-heading"],
  [/text-slate-700\b/g, "text-secondary-text"],
  [/text-slate-600\b/g, "text-secondary-text"],
  [/text-slate-500\b/g, "text-muted"],
  [/text-slate-400\b/g, "text-muted"],
  [/text-slate-300\b/g, "text-disabled"],

  // ---- surfaces
  [/bg-white\b/g, "bg-card"],
  [/bg-slate-50\b/g, "bg-surface"],
  [/bg-slate-100\b/g, "bg-surface"],
  [/bg-slate-200\b/g, "bg-surface-hover"],

  // ---- borders and dividers
  [/border-slate-100\b/g, "border-divider"],
  [/border-slate-200\/80\b/g, "border-line"],
  [/border-slate-200\b/g, "border-line"],
  [/border-slate-300\b/g, "border-line-hover"],
  [/divide-slate-100\b/g, "divide-divider"],
  [/divide-slate-200\b/g, "divide-line"],
  [/ring-slate-200\b/g, "ring-line"],

  // ---- status colours
  [/bg-emerald-50\b/g, "bg-success-bg"],
  [/bg-emerald-100\b/g, "bg-success-bg"],
  [/text-emerald-700\b/g, "text-success"],
  [/text-emerald-600\b/g, "text-success"],
  [/text-emerald-500\b/g, "text-success"],
  [/bg-emerald-600\b/g, "bg-success"],
  [/bg-emerald-500\b/g, "bg-success"],
  [/border-emerald-200\b/g, "border-success/30"],

  [/bg-amber-50\b/g, "bg-warning-bg"],
  [/bg-amber-100\b/g, "bg-warning-bg"],
  [/text-amber-700\b/g, "text-warning"],
  [/text-amber-600\b/g, "text-warning"],
  [/text-amber-500\b/g, "text-warning"],
  [/bg-amber-500\b/g, "bg-warning"],
  [/border-amber-200\b/g, "border-warning/30"],

  [/bg-red-50\b/g, "bg-danger-bg"],
  [/bg-red-100\b/g, "bg-danger-bg"],
  [/text-red-700\b/g, "text-danger"],
  [/text-red-600\b/g, "text-danger"],
  [/text-red-500\b/g, "text-danger"],
  [/bg-red-600\b/g, "bg-danger"],
  [/bg-red-500\b/g, "bg-danger"],
  [/border-red-200\b/g, "border-danger/30"],

  [/bg-sky-50\b/g, "bg-info-bg"],
  [/bg-blue-50\b/g, "bg-info-bg"],
  [/text-sky-700\b/g, "text-info"],
  [/text-sky-600\b/g, "text-info"],
  [/text-blue-700\b/g, "text-info"],
  [/text-blue-600\b/g, "text-info"],
  [/bg-blue-600\b/g, "bg-info"],
  [/border-blue-200\b/g, "border-info/30"],

  // ---- radii become themable
  [/\brounded-2xl\b/g, "rounded-card"],
  [/\brounded-xl\b/g, "rounded-token"],
];

/** Dark-mode variants are redundant now that tokens carry both modes. */
const DARK_VARIANT = new RegExp(
  String.raw`\s?dark:(?:hover:|focus:|focus-visible:|group-hover:|peer-checked:|placeholder:)?` +
    String.raw`(?:bg|text|border|ring|divide|shadow|from|to|via)-` +
    String.raw`(?:slate|zinc|gray|neutral|stone|red|emerald|green|amber|yellow|sky|blue|indigo|violet|purple|white|black)` +
    String.raw`(?:-\d{2,3})?(?:\/\d{1,3}(?:\.\d+)?)?`,
  "g",
);

const DARK_ARBITRARY = /\s?dark:(?:hover:)?(?:bg|text|border|ring)-\[#[0-9A-Fa-f]{3,8}\](?:\/\d{1,3})?/g;

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.tsx?$/.test(entry)) out.push(full);
  }
  return out;
}

function isExcluded(file) {
  const rel = relative(ROOT, file).split("\\").join("/");
  return EXCLUDE.some((ex) => rel.startsWith(ex));
}

let changedFiles = 0;
let totalEdits = 0;

for (const dir of INCLUDE_DIRS) {
  const abs = join(ROOT, dir);
  let files;
  try {
    files = walk(abs);
  } catch {
    continue;
  }

  for (const file of files) {
    if (isExcluded(file)) continue;
    const original = readFileSync(file, "utf8");
    let next = original.replace(DARK_ARBITRARY, "").replace(DARK_VARIANT, "");
    let edits = 0;
    for (const [pattern, replacement] of RULES) {
      next = next.replace(pattern, () => {
        edits += 1;
        return replacement;
      });
    }
    if (next !== original) {
      changedFiles += 1;
      totalEdits += edits;
      if (!DRY) writeFileSync(file, next);
      console.log(`${DRY ? "would update" : "updated"}: ${relative(ROOT, file)} (${edits} class edits)`);
    }
  }
}

console.log(`\n${changedFiles} files, ${totalEdits} class replacements${DRY ? " (dry run)" : ""}.`);
