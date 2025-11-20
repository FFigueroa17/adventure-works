import { remember } from "@epic-web/remember";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { env, isProd } from "../../env.ts";
import * as schema from "./schema.ts";

/**
 * Create a new PostgreSQL connection pool using the DATABASE_URL from env.
 */
function createPool() {
  return new Pool({
    connectionString: env.DATABASE_URL,
  });
}

let client;

/**
 * Use a fresh pool in production, but cache the pool in dev to enable hot reloads.
 * This avoids creating multiple database connections during development.
 */
if (isProd()) {
  client = createPool();
}
else {
  client = remember("dbPool", () => createPool());
}

/**
 * Main Drizzle ORM database instance, typed with our schema.
 */
export const db = drizzle({ client, schema });
export default db;
