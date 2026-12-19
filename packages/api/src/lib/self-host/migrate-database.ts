import { sql } from "drizzle-orm"
import { drizzle } from "drizzle-orm/postgres-js"
import { migrate } from "drizzle-orm/postgres-js/migrator"
import postgres from "postgres"

// Arbitrary key shared by every replica: only one of them migrates at a time.
const MIGRATION_LOCK = 4_242_001

// Applies the drizzle migrations (packages/api/drizzle) on start. A single
// Connection holds a Postgres advisory lock meanwhile, so replicas starting
// Together wait for each other instead of racing.
export const migrateDatabase = async (
  connectionString: string,
  migrationsFolder: string,
) => {
  const client = postgres(connectionString, { max: 1 })
  const db = drizzle(client)

  try {
    await db.execute(sql`select pg_advisory_lock(${MIGRATION_LOCK})`)
    await migrate(db, { migrationsFolder })
    await db.execute(sql`select pg_advisory_unlock(${MIGRATION_LOCK})`)
  } finally {
    await client.end()
  }
}
