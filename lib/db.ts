import "server-only"

import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

import * as schema from "./schema"

const globalForDb = globalThis as unknown as { pool?: Pool }

// Next.js loads .env.local into process.env for server code.
export const pool =
  globalForDb.pool ?? new Pool({ connectionString: process.env.DATABASE_URL })

pool.on("error", (error) =>
  console.error("Postgres pool error:", error.message)
)

// Reuse the pool across hot reloads in development.
if (process.env.NODE_ENV !== "production") {
  globalForDb.pool = pool
}

export const db = drizzle(pool, { schema })

export * from "./schema"