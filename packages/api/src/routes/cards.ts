import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { getCard } from "../lib/cards/get-card"
import { searchCards } from "../lib/cards/search-cards"
import { getPriceHistory } from "../lib/prices/get-price-history"
import {
  cardSearchQuerySchema,
  languageQuerySchema,
  printIdParamSchema,
} from "../schemas/cards"
import type { AppEnv } from "../types/http"

export const cardsRoutes = new Hono<AppEnv>()
  .get(
    "/",
    zValidator("query", cardSearchQuerySchema),
    async ({ req, var: { db, send } }) => {
      const { lang, ...filters } = req.valid("query")
      const { items, total, nextPage } = await searchCards(db, {
        ...filters,
        language: lang,
      })

      return send(items, { total, nextPage, language: lang })
    },
  )
  .get(
    "/:printId",
    zValidator("param", printIdParamSchema),
    zValidator("query", languageQuerySchema),
    async ({ req, var: { db, send, fail } }) => {
      const { printId } = req.valid("param")
      const { lang } = req.valid("query")
      const card = await getCard(db, { printId, language: lang })

      return card ? send(card) : fail("notFound", "Card not found")
    },
  )
  // The trend history of a print in the market of the language (price chart).
  .get(
    "/:printId/prices",
    zValidator("param", printIdParamSchema),
    zValidator("query", languageQuerySchema),
    async ({ req, var: { db, send } }) => {
      const { printId } = req.valid("param")
      const { lang } = req.valid("query")

      return send(await getPriceHistory(db, { printId, language: lang }))
    },
  )
