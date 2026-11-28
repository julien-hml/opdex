import { Hono } from "hono"
import { importCardCatalog } from "../lib/import/import-card-catalog"
import { logger } from "../lib/logger/logger"
import { cardmarketSource, syncPrices } from "../lib/prices/sync-prices"
import { requireAdmin } from "../middleware/auth"
import type { AppEnv } from "../types/http"

export const adminRoutes = new Hono<AppEnv>()
  // Same work as the daily cron, on demand: import the card catalog, then
  // Refresh Cardmarket prices against it (~8s locally).
  .post("/refresh", requireAdmin, async ({ var: { db, send, user } }) => {
    const cards = await importCardCatalog(db)
    const prices = await syncPrices(db, cardmarketSource())

    logger.info(
      { userId: user.id, cards, prices },
      "Catalog refreshed by admin",
    )

    return send({ cards, prices })
  })
