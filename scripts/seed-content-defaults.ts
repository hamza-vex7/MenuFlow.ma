import { seedContentDefaults } from "../src/services/content";

seedContentDefaults()
  .then(() => {
    console.log("Content defaults seeded (fr/en/ar/darija).");
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
