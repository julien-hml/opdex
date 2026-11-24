import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { listSetCards } from "../lib/sets/list-set-cards"
import { getSetByCode, listSets } from "../lib/sets/list-sets"
import { sortForSet } from "../lib/sets/sort-for-set"
import { languageQuerySchema, setCodeParamSchema } from "../schemas/cards"
import type { AppEnv } from "../types/http"

export const setsRoutes = new Hono<AppEnv>()
  .get("/", async ({ var: { db, send } }) => send(await listSets(db)))
  .get(
    "/:code",
    zValidator("param", setCodeParamSchema),
    zValidator("query", languageQuerySchema),
    async ({ req, var: { db, send, fail } }) => {
      const { code } = req.valid("param")
      const { lang } = req.valid("query")
      const set = await getSetByCode(db, code)

      if (!set) {
        return fail("notFound", "Set not found")
      }

      const cards = await listSetCards(db, { setId: set.id, language: lang })

      return send(
        {
          code: set.code,
          kind: set.kind,
          names: set.names,
          cards: sortForSet(cards, set.code),
        },
        { language: lang },
      )
    },
  )
