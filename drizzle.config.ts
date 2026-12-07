import { defineConfig } from "drizzle-kit"

const url = process.env.DATABASE_URL || "file:./local.db"
const isRemote = !url.startsWith("file:")

export default defineConfig(
  isRemote
    ? {
        dialect: "turso",
        schema: "./lib/db/schema.ts",
        out: "./drizzle",
        dbCredentials: {
          url,
          authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
        },
      }
    : {
        dialect: "sqlite",
        schema: "./lib/db/schema.ts",
        out: "./drizzle",
        dbCredentials: { url },
      },
)
