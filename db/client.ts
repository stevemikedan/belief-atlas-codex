import { loadEnvironment } from "./env";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

export function createDb(databaseUrl = process.env.DATABASE_URL) {
  loadEnvironment();
  const resolvedUrl = databaseUrl ?? process.env.DATABASE_URL;

  if (!resolvedUrl) {
    throw new Error("DATABASE_URL is not set.");
  }

  const client = postgres(resolvedUrl, {
    prepare: false,
  });

  return drizzle(client, { schema });
}

export type BeliefAtlasDb = ReturnType<typeof createDb>;
