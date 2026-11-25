import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { getCollectionSummary } from "../lib/collection/get-collection-summary"
import {
  getPrintQuantities,
  getQuantities,
} from "../lib/collection/get-quantities"
import { listCollectionCards } from "../lib/collection/list-collection-cards"
import { isPrintReleasedIn, setQuantity } from "../lib/collection/set-quantity"
import { requireUser } from "../middleware/auth"
import {
  collectionCardsQuerySchema,
  collectionItemParamSchema,
  languageQuerySchema,
  printIdParamSchema,
  quantityBodySchema,
} from "../schemas/cards"
import type { AppEnv } from "../types/http"

export const collectionRoutes = new Hono<AppEnv>()
  .use(requireUser)
  .get(
    "/summary",
    zValidator("query", languageQuerySchema),
    async ({ req, var: { db, send, user } }) =>
      send(
        await getCollectionSummary(db, {
          userId: user.id,
          language: req.valid("query").lang,
        }),
      ),
  )
  .get(
    "/cards",
    zValidator("query", collectionCardsQuerySchema),
    async ({ req, var: { db, send, user } }) => {
      const { lang, duplicates } = req.valid("query")

      return send(
        await listCollectionCards(db, {
          userId: user.id,
          language: lang,
          duplicatesOnly: duplicates,
        }),
      )
    },
  )
  .get(
    "/quantities",
    zValidator("query", languageQuerySchema),
    async ({ req, var: { db, send, user } }) =>
      send(
        await getQuantities(db, {
          userId: user.id,
          language: req.valid("query").lang,
        }),
      ),
  )
  .get(
    "/prints/:printId",
    zValidator("param", printIdParamSchema),
    async ({ req, var: { db, send, user } }) =>
      send(
        await getPrintQuantities(db, {
          userId: user.id,
          printId: req.valid("param").printId,
        }),
      ),
  )
  .put(
    "/prints/:printId/:lang",
    zValidator("param", collectionItemParamSchema),
    zValidator("json", quantityBodySchema),
    async ({ req, var: { db, send, fail, user } }) => {
      const { printId, lang } = req.valid("param")
      const { quantity } = req.valid("json")

      if (!(await isPrintReleasedIn(db, { printId, language: lang }))) {
        return fail("notFound", "This print does not exist in this language")
      }

      return send(
        await setQuantity(db, {
          userId: user.id,
          printId,
          language: lang,
          quantity,
        }),
      )
    },
  )
