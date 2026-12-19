import { createDatabase } from "./db"
import { parseEnv } from "./env"
import type { CatalogRefreshScope } from "./lib/admin/constants"
import { recordCatalogRefresh } from "./lib/admin/record-catalog-refresh"
import { startCatalogRefresh } from "./lib/admin/start-catalog-refresh"
import { logger } from "./lib/logger/logger"
import type { ApiBindings } from "./types/http"

// Cloudflare Cron Trigger, once a day: refresh Cardmarket prices (3 catalog
// Files). The card import runs in GitHub Actions instead, in
// .github/workflows/cards.yml: its ~170 GitHub reads go over the 50
// Subrequests a Worker run gets on the free plan, and then the price files
// Were refused too. Recorded as a catalog refresh, and skipped while an
// Admin's refresh runs. Self-hosted servers have no such limit and pass "all".
export const runDailyRefresh = async (
  bindings: ApiBindings,
  scope: CatalogRefreshScope = "prices",
) => {
  const database = createDatabase(parseEnv(bindings).DATABASE_URL)

  try {
    const refresh = await startCatalogRefresh(database.db, {
      startedBy: null,
      scope,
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
