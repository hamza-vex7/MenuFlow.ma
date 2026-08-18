import { listThemes, activateTheme, getActiveTheme } from "../src/services/theme";

async function main() {
  const slug = process.argv[2] || "menuflow-red";
  const themes = await listThemes();
  const theme = themes.find((t) => t.slug === slug);
  if (!theme) throw new Error(`theme ${slug} missing`);
  await activateTheme(theme.id, "visual-test");
  const active = await getActiveTheme();
  console.log("active", active.slug, active.light.primary);
  console.log("css selector", active.css.slice(0, 40));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
