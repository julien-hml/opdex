import { createDatabase } from "./db"
import { parseEnv } from "./env"
import { logger } from "./lib/logger/logger"
import { cardmarketSource, syncPrices } from "./lib/prices/sync-prices"
import type { ApiBindings } from "./types/http"

// Cloudflare Cron Trigger: refresh Cardmarket prices once a day.
export const syncCardmarketPrices = async (bindings: ApiBindings) => {
  const database = createDatabase(parseEnv(bindings).DATABASE_URL)

  try {
    const result = await syncPrices(database.db, cardmarketSource())

    logger.info(result, "Cardmarket prices synced")

    return result
  } finally {
    await database.close()
  }
}
