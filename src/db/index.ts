import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "@/server/env";
import * as schema from "./schema";

// Reuse the pool across hot reloads in development.
const globalForDb = globalThis as unknown as { pool?: Pool };

function createPool() {
  const pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 5000,
  });
  // The pool already drops a connection that breaks while idle. Without a
  // listener, that error would also stop the process.
  pool.on("error", (error) => {
    console.warn("Idle database connection lost:", error.message);
  });
  // Vercel pauses the function between requests, and a connection left open
  // is dead when it wakes up. This keeps it awake until the idle ones close.
  attachDatabasePool(pool);
  return pool;
}

const pool = globalForDb.pool ?? createPool();

if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;

export const db = drizzle(pool, { schema });
