import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import * as schema from "./schema"

// One client per request on Cloudflare Workers (Hyperdrive pools the real
// Connections), one long-lived client in Node scripts and tests.
export const createDatabase = (connectionString: string) => {
  const client = postgres(connectionString, {
    max: 5,
    // Hyperdrive does not support the extra round-trip used to fetch types.
    // eslint-disable-next-line camelcase
    fetch_types: false,
  })

  return {
    db: drizzle(client, { schema, casing: "snake_case" }),
    close: () => client.end(),
  }
}

export type Database = ReturnType<typeof createDatabase>["db"]
