import { drizzle } from "drizzle-orm/postgres-js"
import { migrate } from "drizzle-orm/postgres-js/migrator"
import { existsSync } from "node:fs"
import postgres from "postgres"
import "../scripts/load-env"

const MIGRATIONS_FOLDER = "./drizzle"

// Runs once, in the main process, before any integration test worker starts.
// Idempotent: drizzle skips migrations already recorded in its journal.
export default async function setup() {
  if (!existsSync(`${MIGRATIONS_FOLDER}/meta/_journal.json`)) {
    return
  }

  const client = postgres(
    process.env.DATABASE_URL_TEST ??
      "postgresql://opdex:opdex@localhost:5433/opdex_test",
    { max: 1, onnotice: () => null },
  )

  await migrate(drizzle(client), { migrationsFolder: MIGRATIONS_FOLDER })
  await client.end()
}
