import { createDatabase } from "../src/db"
import { logger } from "../src/lib/logger/logger"
import { cardmarketSource, syncPrices } from "../src/lib/prices/sync-prices"
import { fixtureCatalog } from "./cardmarket-fixture"
import "./load-env"

// Usage:
//   pnpm prices:sync             # today's Cardmarket price guide
//   pnpm prices:sync --fixture   # the committed fixture (tests, e2e, offline)
const url =
  process.env.NODE_ENV === "test"
    ? process.env.DATABASE_URL_TEST
    : process.env.DATABASE_URL

if (!url) {
  throw new Error("DATABASE_URL is required")
}

const database = createDatabase(url)
const source = process.argv.includes("--fixture")
  ? fixtureCatalog
  : cardmarketSource()

logger.info({}, "Syncing Cardmarket prices...")
logger.info(await syncPrices(database.db, source), "Prices synced")
await database.close()
