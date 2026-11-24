// to do
import { config } from "dotenv"
import { defineConfig } from "drizzle-kit"

// Drizzle Kit loads .env, but Next.js projects keep secrets in .env.local
config({ path: [".env.local", ".env"], quiet: true })

export default defineConfig({
  schema: "./lib/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED!,
  },
})
