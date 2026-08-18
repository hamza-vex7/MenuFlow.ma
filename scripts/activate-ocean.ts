import { listThemes, activateTheme, getActiveTheme } from "../src/services/theme";

async function main() {
  const themes = await listThemes();
  const blue = themes.find((t) => t.slug === "ocean-blue");
  if (!blue) throw new Error("ocean-blue missing");
  await activateTheme(blue.id, "visual-test");
  const active = await getActiveTheme();
  console.log("active", active.slug, active.light.primary);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
