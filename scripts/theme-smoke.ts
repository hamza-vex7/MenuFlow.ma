import { prisma } from "../src/lib/db/prisma";
import {
  activateTheme,
  getActiveTheme,
  listThemeVersions,
  restoreThemeVersion,
  saveThemeTokens,
  snapshotTheme,
} from "../src/services/theme";
import { listThemes } from "../src/services/theme";

async function main() {
  const themes = await listThemes();
  const red = themes.find((t) => t.slug === "menuflow-red");
  const blue = themes.find((t) => t.slug === "ocean-blue");
  if (!red || !blue) throw new Error("presets missing");

  await activateTheme(red.id, "seed-test");
  let active = await getActiveTheme();
  console.log("1 active", active.slug, "primary", active.light.primary);

  const light = { ...active.light, primary: "#2563EB", btnPrimaryBg: "#2563EB", sidebarActiveBg: "#2563EB" };
  const dark = { ...active.dark, primary: "#2563EB", btnPrimaryBg: "#2563EB", sidebarActiveBg: "#2563EB" };

  const draft = await saveThemeTokens(red.id, { light, dark, publish: false }, "seed-test");
  if (!draft.ok) throw new Error(draft.errors.join(", "));
  active = await getActiveTheme();
  console.log("2 after draft primary still", active.light.primary, "hasDraft", active.hasDraft);

  const published = await saveThemeTokens(red.id, { light, dark, publish: true }, "seed-test");
  if (!published.ok) throw new Error(published.errors.join(", "));
  active = await getActiveTheme();
  console.log("3 after publish primary", active.light.primary);
  if (active.light.primary !== "#2563EB") throw new Error("publish did not apply");
  if (!active.css.includes("--mf-primary:#2563EB")) throw new Error("css missing primary");

  await snapshotTheme(red.id, "Blue smoke test", undefined, "seed-test");
  const versions = await listThemeVersions(red.id);
  console.log("4 versions", versions.length, versions[0]?.label);

  const restoreTarget = versions.find((v) => v.label.startsWith("Avant publication"));
  if (!restoreTarget) throw new Error("pre-publish version missing");
  const restored = await restoreThemeVersion(restoreTarget.id, "seed-test");
  if (!restored.ok) throw new Error(restored.errors.join(", "));
  active = await getActiveTheme();
  console.log("5 after restore primary", active.light.primary);
  if (active.light.primary !== "#E53935") throw new Error("rollback failed");

  await activateTheme(blue.id, "seed-test");
  active = await getActiveTheme();
  console.log("6 activated ocean-blue primary", active.light.primary, "sidebar", active.light.sidebarBg);
  if (active.light.primary !== "#2563EB") throw new Error("ocean-blue primary mismatch");

  await activateTheme(red.id, "seed-test");
  active = await getActiveTheme();
  console.log("7 restored menuflow-red", active.light.primary);

  await prisma.$disconnect();
  console.log("SMOKE OK");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
