import { createDb } from "./client";
import { loadEnvironment } from "./env";
import { seedDatabase } from "./seed-runner";

async function seed() {
  loadEnvironment();
  const db = createDb();

  await seedDatabase(db);

  console.log("Belief Atlas seed completed.");
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
