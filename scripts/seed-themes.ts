import { ensureThemeDefaults, listThemes } from "../src/services/theme";

async function main() {
  await ensureThemeDefaults();
  const themes = await listThemes();
  console.log(
    themes.map((t) => ({ slug: t.slug, name: t.name, active: t.isActive })).map((t) => JSON.stringify(t)).join("\n"),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
