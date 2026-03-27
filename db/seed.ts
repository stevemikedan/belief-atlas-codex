import { createDbConnection } from "./client";
import { loadEnvironment } from "./env";
import { seedDatabase } from "./seed-runner";

async function seed() {
  loadEnvironment();
  const { db, client } = createDbConnection();

  try {
    await seedDatabase(db);
    console.log("Belief Atlas seed completed.");
  } finally {
    await client.end();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
