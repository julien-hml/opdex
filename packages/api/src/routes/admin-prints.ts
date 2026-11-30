import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { logger } from "../lib/logger/logger"
import { cardmarketCandidates } from "../lib/prices/cardmarket-candidates"
import { cardmarketPathOf } from "../lib/prices/cardmarket-path-of"
import { getPriceOverride } from "../lib/prices/get-price-override"
import { marketOf } from "../lib/prices/markets"
import { removePriceOverride } from "../lib/prices/remove-price-override"
import { setPriceOverride } from "../lib/prices/set-price-override"
import { cardmarketSource, syncPrices } from "../lib/prices/sync-prices"
import { requireAdmin } from "../middleware/auth"
import { priceOverrideBodySchema } from "../schemas/admin"
import { languageQuerySchema, printIdParamSchema } from "../schemas/cards"
import type { AppEnv } from "../types/http"

// An admin's tools for one print's Cardmarket price. Cardmarket only
// Publishes whole-game files, so each one downloads today's catalog.
export const adminPrintsRoutes = new Hono<AppEnv>()
  // The Cardmarket prices of one print, from today's catalog (every market).
  .post(
    "/:printId/prices",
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
  // The Cardmarket products of the print's card number, to choose its one in
  // The market of the language; `chosen`: an admin's choice there, if any.
  .get(
    "/:printId/cardmarket-products",
    requireAdmin,
    zValidator("param", printIdParamSchema),
    zValidator("query", languageQuerySchema),
    async ({ req, var: { db, send, fail } }) => {
      const { printId } = req.valid("param")
      const market = marketOf(req.valid("query").lang)
      const print = await getPriceOverride(db, { printId, market })

      if (!print) {
        return fail("notFound", "Print not found")
      }

      const catalog = await cardmarketSource()()

      return send({
        products: cardmarketCandidates(catalog, print.code),
        chosen: print.chosen,
      })
    },
  )
  // Prices the print in the market of the language from the product the
  // Admin chose (one of its card number's), now and at every sync.
  .put(
    "/:printId/cardmarket-product",
    requireAdmin,
    zValidator("param", printIdParamSchema),
    zValidator("json", priceOverrideBodySchema),
    async ({ req, var: { db, send, fail, user } }) => {
      const { printId } = req.valid("param")
      const { lang, idProduct, url } = req.valid("json")
      const market = marketOf(lang)
      const print = await getPriceOverride(db, { printId, market })

      if (!print) {
        return fail("notFound", "Print not found")
      }

      const catalog = await cardmarketSource()()
      const candidates = cardmarketCandidates(catalog, print.code)

      if (!candidates.some((product) => product.idProduct === idProduct)) {
        return fail("badRequest", "Not a Cardmarket product of this card")
      }

      await setPriceOverride(db, {
        printId,
        market,
        cardmarketProductId: idProduct,
        cardmarketPath: cardmarketPathOf(url),
      })

      const prices = await syncPrices(db, () => Promise.resolve(catalog), {
        printIds: [printId],
      })

      logger.info(
        { userId: user.id, printId, market, idProduct },
        "Print Cardmarket product chosen",
      )

      return send(prices)
    },
  )
  // Back to the automatic match.
  .delete(
    "/:printId/cardmarket-product",
    requireAdmin,
    zValidator("param", printIdParamSchema),
    zValidator("query", languageQuerySchema),
    async ({ req, var: { db, send, user } }) => {
      const { printId } = req.valid("param")
      const market = marketOf(req.valid("query").lang)

      await removePriceOverride(db, { printId, market })

      const prices = await syncPrices(db, cardmarketSource(), {
        printIds: [printId],
      })

      logger.info(
        { userId: user.id, printId, market },
        "Print Cardmarket product reset",
      )

      return send(prices)
    },
  )
