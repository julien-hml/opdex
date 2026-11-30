import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { getCatalogRefresh } from "../lib/admin/get-catalog-refresh"
import { recordCatalogRefresh } from "../lib/admin/record-catalog-refresh"
import { startCatalogRefresh } from "../lib/admin/start-catalog-refresh"
import { logger } from "../lib/logger/logger"
import { cardmarketSource, syncPrices } from "../lib/prices/sync-prices"
import { requireAdmin } from "../middleware/auth"
import { catalogRefreshBodySchema } from "../schemas/admin"
import { printIdParamSchema } from "../schemas/cards"
import type { AppEnv } from "../types/http"

export const adminRoutes = new Hono<AppEnv>()
  // The latest catalog refresh: the user menu polls it while one runs, so the
  // Refresh stays shown as running after a reload or in another tab.
  .get("/refresh", requireAdmin, async ({ var: { db, send } }) =>
    send(await getCatalogRefresh(db)),
  )
  // The daily cron's work on demand (scope "all": import the card catalog, then
  // Refresh Cardmarket prices against it), or only the cards or the prices.
  // Answers at once with the running refresh; the work goes on in the
  // Background. 409 if one already runs.
  .post(
    "/refresh",
    requireAdmin,
    zValidator("json", catalogRefreshBodySchema),
    async ({ req, var: { db, send, fail, background, user } }) => {
      const { scope } = req.valid("json")
      const refresh = await startCatalogRefresh(db, {
        startedBy: user.id,
        scope,
      })

      if (!refresh) {
        return fail("conflict", "A refresh is already running")
      }

      background(async (taskDb) => {
        const result = await recordCatalogRefresh(taskDb, refresh)

        logger.info(
          { userId: user.id, scope, ...result },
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
