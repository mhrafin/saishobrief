import "server-only"

import { createClient, type Client } from "@libsql/client"
import { drizzle } from "drizzle-orm/libsql"
import { getServerEnv } from "../server/env"
import * as schema from "./schema"

const globalForDb = globalThis as unknown as {
  libsqlClient?: Client
}

function createDbClient() {
  const env = getServerEnv()
  return createClient({
    url: env.DATABASE_URL,
    authToken: env.DATABASE_AUTH_TOKEN,
  })
}

const client = globalForDb.libsqlClient ?? createDbClient()

if (process.env.NODE_ENV !== "production") {
  globalForDb.libsqlClient = client
}

export const db = drizzle(client, { schema })
export { client }
