import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { getCatalogRefresh } from "../lib/admin/get-catalog-refresh"
import { recordCatalogRefresh } from "../lib/admin/record-catalog-refresh"
import { startCatalogRefresh } from "../lib/admin/start-catalog-refresh"
import { logger } from "../lib/logger/logger"
import { cardmarketSource, syncPrices } from "../lib/prices/sync-prices"
import { requireAdmin } from "../middleware/auth"
import { printIdParamSchema } from "../schemas/cards"
import type { AppEnv } from "../types/http"

export const adminRoutes = new Hono<AppEnv>()
  // The latest catalog refresh: the user menu polls it while one runs, so the
  // Refresh stays shown as running after a reload or in another tab.
  .get("/refresh", requireAdmin, async ({ var: { db, send } }) =>
    send(await getCatalogRefresh(db)),
  )
  // Same work as the daily cron, on demand: import the card catalog, then
  // Refresh Cardmarket prices against it. Answers at once with the running
  // Refresh; the work goes on in the background. 409 if one already runs.
  .post(
    "/refresh",
    requireAdmin,
    async ({ var: { db, send, fail, background, user } }) => {
      const refresh = await startCatalogRefresh(db, { startedBy: user.id })

      if (!refresh) {
        return fail("conflict", "A refresh is already running")
      }

      background(async (taskDb) => {
        const result = await recordCatalogRefresh(taskDb, refresh.id)

        logger.info(
          { userId: user.id, ...result },
          "Catalog refreshed by admin",
        )
      })

      return send(refresh, {}, 202)
    },
  )
  // The Cardmarket prices of one print, from today's catalog (every market).
  // Cardmarket only publishes whole-game files, so it still downloads them.
  .post(
    "/prints/:printId/prices",
    requireAdmin,
    zValidator("param", printIdParamSchema),
    async ({ req, var: { db, send, user } }) => {
      const { printId } = req.valid("param")
      const prices = await syncPrices(db, cardmarketSource(), {
        printIds: [printId],
      })

      logger.info({ userId: user.id, printId, prices }, "Print price refreshed")

      return send(prices)
    },
  )
