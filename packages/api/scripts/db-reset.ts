import { reset } from "drizzle-seed"
import { createDatabase } from "../src/db"
import * as schema from "../src/db/schema"
import { logger } from "../src/lib/logger/logger"
import "./load-env"

const url =
  process.env.NODE_ENV === "test"
    ? process.env.DATABASE_URL_TEST
    : process.env.DATABASE_URL

if (!url) {
  throw new Error("DATABASE_URL is required")
}

const database = createDatabase(url)

logger.info({}, "Resetting database...")

await reset(database.db, schema)
await database.close()
