import { sql } from "drizzle-orm"
import { afterAll, beforeEach } from "vitest"
import { createDatabase } from "../../src/db"

const database = createDatabase(process.env.DATABASE_URL_TEST!)

export const { db } = database

// Tables wiped between tests. TRUNCATE ... CASCADE clears child tables via FKs.
const TABLES = ["users", "verifications", "sets", "cards", "catalog_refreshes"]

const resetDb = async () => {
  if (TABLES.length === 0) {
    return
  }

  await db.execute(
    sql.raw(
      `TRUNCATE TABLE ${TABLES.map((t) => `"${t}"`).join(", ")} RESTART IDENTITY CASCADE`,
    ),
  )
}

// Register the standard integration lifecycle: a clean DB before each test and
// A closed client once the file is done (so the worker process can exit).
export const useTestDb = () => {
  beforeEach(resetDb)

  afterAll(async () => {
    await database.close()
  })
}
