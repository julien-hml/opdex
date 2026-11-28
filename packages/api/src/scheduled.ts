import { type Database, createDatabase } from "./db"
import { parseEnv } from "./env"
import { buildCatalog } from "./lib/import/build-catalog"
import { githubReader, loadPacks } from "./lib/import/load-packs"
import { persistCatalog } from "./lib/import/persist-catalog"
import { logger } from "./lib/logger/logger"
import { cardmarketSource, syncPrices } from "./lib/prices/sync-prices"
import type { ApiBindings } from "./types/http"

const importCards = async (db: Database) => {
  const counts = await persistCatalog(
    db,
    buildCatalog(await loadPacks(githubReader())),
  )

  logger.info(counts, "Card catalog imported")
}

// Cloudflare Cron Trigger, once a day: import the punk-records card catalog
// (new sets and languages), then refresh Cardmarket prices against it. A failed
// Import is logged and does not keep prices from being refreshed.
export const runDailyRefresh = async (bindings: ApiBindings) => {
  const database = createDatabase(parseEnv(bindings).DATABASE_URL)

  try {
    await importCards(database.db).catch((err: unknown) => {
      logger.error({ err: String(err) }, "Card catalog import failed")
    })

    const result = await syncPrices(database.db, cardmarketSource())

    logger.info(result, "Cardmarket prices synced")

    return result
  } finally {
    await database.close()
  }
}
