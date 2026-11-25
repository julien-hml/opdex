import { sql } from "drizzle-orm"
import type { Database } from "../../db"
import {
  cardPrintLocalizations,
  cardPrints,
  cards,
  setReleases,
  sets,
} from "../../db/schema"
import type { Catalog } from "./types"

const BATCH_SIZE = 500

const chunk = <T>(items: T[]) =>
  Array.from({ length: Math.ceil(items.length / BATCH_SIZE) }, (_, index) =>
    items.slice(index * BATCH_SIZE, (index + 1) * BATCH_SIZE),
  )

// `SET col = excluded.col` for every given column (upsert = full refresh).
// Columns are snake_cased by the `casing` option of the client.
const excluded = (keys: string[]) =>
  Object.fromEntries(
    keys.map((key) => [
      key,
      sql.raw(
        `excluded."${key.replace(/[A-Z]/gu, (c) => `_${c.toLowerCase()}`)}"`,
      ),
    ]),
  )

type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0]

const upsertSets = async (tx: Tx, catalog: Catalog) => {
  const rows = await tx
    .insert(sets)
    .values(catalog.sets.map(({ key, code, kind }) => ({ key, code, kind })))
    .onConflictDoUpdate({
      target: sets.key,
      set: excluded(["code", "kind"]),
    })
    .returning({ id: sets.id, key: sets.key })
  const ids = new Map(rows.map((row) => [row.key, row.id]))

  await tx
    .insert(setReleases)
    .values(
      catalog.sets.flatMap((set) =>
        set.releases.map((release) => ({
          ...release,
          setId: ids.get(set.key)!,
        })),
      ),
    )
    .onConflictDoUpdate({
      target: [setReleases.setId, setReleases.language],
      set: excluded(["packId", "name"]),
    })

  return ids
}

const upsertCards = async (tx: Tx, catalog: Catalog) => {
  const ids = new Map<string, string>()

  for (const batch of chunk(catalog.cards)) {
    // eslint-disable-next-line no-await-in-loop
    const rows = await tx
      .insert(cards)
      .values(batch)
      .onConflictDoUpdate({
        target: cards.code,
        set: excluded([
          "category",
          "colors",
          "attributes",
          "cost",
          "power",
          "counter",
        ]),
      })
      .returning({ id: cards.id, code: cards.code })

    for (const row of rows) {
      ids.set(row.code, row.id)
    }
  }

  return ids
}

const upsertPrints = async (
  tx: Tx,
  catalog: Catalog,
  refs: { setIds: Map<string, string>; cardIds: Map<string, string> },
) => {
  const ids = new Map<string, string>()

  for (const batch of chunk(catalog.prints)) {
    // eslint-disable-next-line no-await-in-loop
    const rows = await tx
      .insert(cardPrints)
      .values(
        batch.map(({ officialId, cardCode, setKey, variant, rarity }) => ({
          officialId,
          variant,
          rarity,
          cardId: refs.cardIds.get(cardCode)!,
          setId: refs.setIds.get(setKey)!,
        })),
      )
      .onConflictDoUpdate({
        target: cardPrints.officialId,
        set: excluded(["cardId", "setId", "variant", "rarity"]),
      })
      .returning({ id: cardPrints.id, officialId: cardPrints.officialId })

    for (const row of rows) {
      ids.set(row.officialId, row.id)
    }
  }

  return ids
}

const upsertLocalizations = async (
  tx: Tx,
  catalog: Catalog,
  refs: { setIds: Map<string, string>; printIds: Map<string, string> },
) => {
  for (const batch of chunk(catalog.localizations)) {
    // eslint-disable-next-line no-await-in-loop
    await tx
      .insert(cardPrintLocalizations)
      .values(
        batch.map(({ officialId, setKey, ...localization }) => ({
          ...localization,
          printId: refs.printIds.get(officialId)!,
          setId: refs.setIds.get(setKey)!,
        })),
      )
      .onConflictDoUpdate({
        target: [
          cardPrintLocalizations.printId,
          cardPrintLocalizations.language,
        ],
        set: excluded([
          "setId",
          "name",
          "effect",
          "trigger",
          "types",
          "imageUrl",
        ]),
      })
  }
}

// Idempotent: re-running an import refreshes rows in place (ids are stable,
// So collections pointing at prints are never broken).
export const persistCatalog = (db: Database, catalog: Catalog) =>
  db.transaction(async (tx) => {
    const setIds = await upsertSets(tx, catalog)
    const cardIds = await upsertCards(tx, catalog)
    const printIds = await upsertPrints(tx, catalog, { setIds, cardIds })

    await upsertLocalizations(tx, catalog, { setIds, printIds })

    return {
      sets: setIds.size,
      cards: cardIds.size,
      prints: printIds.size,
      localizations: catalog.localizations.length,
    }
  })
