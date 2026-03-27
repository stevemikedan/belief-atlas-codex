import { loadEnvironment } from "./env";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

type CachedConnection = ReturnType<typeof drizzle<typeof schema>> & { $client?: ReturnType<typeof postgres> };

const cachedConnections = new Map<
  string,
  {
    db: ReturnType<typeof drizzle<typeof schema>>;
    client: ReturnType<typeof postgres>;
  }
>();

export function createDbConnection(databaseUrl = process.env.DATABASE_URL) {
  loadEnvironment();
  const resolvedUrl = databaseUrl ?? process.env.DATABASE_URL;

  if (!resolvedUrl) {
    throw new Error("DATABASE_URL is not set.");
  }

  const client = postgres(resolvedUrl, {
    prepare: false,
  });

  const db = drizzle(client, { schema });
  return { db, client };
}

export function createDb(databaseUrl = process.env.DATABASE_URL) {
  loadEnvironment();
  const resolvedUrl = databaseUrl ?? process.env.DATABASE_URL;

  if (!resolvedUrl) {
    throw new Error("DATABASE_URL is not set.");
  }

  const existing = cachedConnections.get(resolvedUrl);
  if (existing) {
    return existing.db;
  }

  const connection = createDbConnection(resolvedUrl);
  cachedConnections.set(resolvedUrl, connection);
  return connection.db;
}

export type BeliefAtlasDb = ReturnType<typeof createDb>;
