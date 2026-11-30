import { createDatabase } from "./db"
import { parseEnv } from "./env"
import { recordCatalogRefresh } from "./lib/admin/record-catalog-refresh"
import { startCatalogRefresh } from "./lib/admin/start-catalog-refresh"
import { logger } from "./lib/logger/logger"
import type { ApiBindings } from "./types/http"

// Cloudflare Cron Trigger, once a day: import the punk-records card catalog
// (new sets and languages), then refresh Cardmarket prices against it. A failed
// Import is logged and does not keep prices from being refreshed. Recorded as a
// Catalog refresh, and skipped while an admin's refresh runs.
export const runDailyRefresh = async (bindings: ApiBindings) => {
  const database = createDatabase(parseEnv(bindings).DATABASE_URL)

  try {
    const refresh = await startCatalogRefresh(database.db, {
      startedBy: null,
      scope: "all",
    })

    if (!refresh) {
      logger.info({}, "Daily refresh skipped: a refresh is already running")

      return null
    }

    const result = await recordCatalogRefresh(database.db, refresh)

    logger.info(result, "Catalog refreshed")

    return result
  } finally {
    await database.close()
  }
}
