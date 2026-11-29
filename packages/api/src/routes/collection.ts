import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { getCollectionSummary } from "../lib/collection/get-collection-summary"
import {
  getPrintQuantities,
  getQuantities,
} from "../lib/collection/get-quantities"
import { getSetValue } from "../lib/collection/get-set-value"
import { listCollectionCards } from "../lib/collection/list-collection-cards"
import { isPrintReleasedIn, setQuantity } from "../lib/collection/set-quantity"
import { getWantedPrintIds, setWanted } from "../lib/collection/wanted"
import { requireUser } from "../middleware/auth"
import {
  collectionCardsQuerySchema,
  collectionItemParamSchema,
  languageQuerySchema,
  printIdParamSchema,
  quantityBodySchema,
  setValueQuerySchema,
  wantedBodySchema,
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
    "/value",
    zValidator("query", setValueQuerySchema),
    async ({ req, var: { db, send, user } }) => {
      const { lang, set } = req.valid("query")

      return send(
        await getSetValue(db, {
          userId: user.id,
          language: lang,
          setCode: set,
        }),
      )
    },
  )
  .get(
    "/cards",
    zValidator("query", collectionCardsQuerySchema),
    async ({ req, var: { db, send, user } }) => {
      const { lang, view } = req.valid("query")

      return send(
        await listCollectionCards(db, {
          userId: user.id,
          language: lang,
          view,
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
  .get(
    "/wanted",
    zValidator("query", languageQuerySchema),
    async ({ req, var: { db, send, user } }) =>
      send(
        await getWantedPrintIds(db, {
          userId: user.id,
          language: req.valid("query").lang,
        }),
      ),
  )
  .put(
    "/wanted/:printId/:lang",
    zValidator("param", collectionItemParamSchema),
    zValidator("json", wantedBodySchema),
    async ({ req, var: { db, send, fail, user } }) => {
      const { printId, lang } = req.valid("param")

      if (!(await isPrintReleasedIn(db, { printId, language: lang }))) {
        return fail("notFound", "This print does not exist in this language")
      }

      return send(
        await setWanted(db, {
          userId: user.id,
          printId,
          language: lang,
          wanted: req.valid("json").wanted,
        }),
      )
    },
  )
