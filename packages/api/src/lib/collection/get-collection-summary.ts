import { and, count, eq, sql, sum } from "drizzle-orm"
import type { Database } from "../../db"
import {
  cardPrices,
  cardPrintLocalizations,
  collectionItems,
  sets,
  wantedItems,
} from "../../db/schema"
import { type CardLanguage, SET_KINDS } from "../cards/constants"
import { marketOf } from "../prices/markets"

type Scope = { userId: string; language: CardLanguage }

// Prints per set in one language (the denominator of the completion).
const setTotals = (db: Database, language: CardLanguage) =>
  db
    .select({ setId: cardPrintLocalizations.setId, total: count() })
    .from(cardPrintLocalizations)
    .where(eq(cardPrintLocalizations.language, language))
    .groupBy(cardPrintLocalizations.setId)

// Distinct prints and copies owned per set, through the set the print was
// Released in for that language.
const ownedPerSet = (db: Database, { userId, language }: Scope) =>
  db
    .select({
      setId: cardPrintLocalizations.setId,
      owned: count(),
      copies: sum(collectionItems.quantity).mapWith(Number),
      duplicates:
        sql<number>`count(*) filter (where ${collectionItems.quantity} > 1)`.mapWith(
          Number,
        ),
    })
    .from(collectionItems)
    .innerJoin(
      cardPrintLocalizations,
      and(
        eq(cardPrintLocalizations.printId, collectionItems.printId),
        eq(cardPrintLocalizations.language, collectionItems.language),
      ),
    )
    .where(
      and(
        eq(collectionItems.userId, userId),
        eq(collectionItems.language, language),
      ),
    )
    .groupBy(cardPrintLocalizations.setId)

// Cardmarket trend value of the copies owned, in cents (unpriced prints count 0).
const collectionValue = async (db: Database, { userId, language }: Scope) => {
  const [row] = await db
    .select({
      value:
        sql<number>`coalesce(sum(${cardPrices.trend} * ${collectionItems.quantity}), 0)`.mapWith(
          Number,
        ),
    })
    .from(collectionItems)
    .innerJoin(
      cardPrices,
      and(
        eq(cardPrices.printId, collectionItems.printId),
        eq(cardPrices.market, marketOf(language)),
      ),
    )
    .where(
      and(
        eq(collectionItems.userId, userId),
        eq(collectionItems.language, language),
      ),
    )

  return row.value
}

const wantedCount = async (db: Database, { userId, language }: Scope) => {
  const [row] = await db
    .select({ wanted: count() })
    .from(wantedItems)
    .where(
      and(eq(wantedItems.userId, userId), eq(wantedItems.language, language)),
    )

  return row.wanted
}

// Completion of every set released in the language, plus collection totals.
export const getCollectionSummary = async (db: Database, scope: Scope) => {
  const [allSets, totals, owned, value, wanted] = await Promise.all([
    db.select().from(sets),
    setTotals(db, scope.language),
    ownedPerSet(db, scope),
    collectionValue(db, scope),
    wantedCount(db, scope),
  ])

  const bySet = allSets
    .map((set) => {
      const mine = owned.find((row) => row.setId === set.id)

      return {
        code: set.code,
        kind: set.kind,
        total: totals.find((row) => row.setId === set.id)?.total ?? 0,
        owned: mine?.owned ?? 0,
        copies: mine?.copies ?? 0,
      }
    })
    .filter((set) => set.total > 0)
    .sort(
      (a, b) =>
        SET_KINDS.indexOf(a.kind) - SET_KINDS.indexOf(b.kind) ||
        a.code.localeCompare(b.code, "en", { numeric: true }),
    )

  return {
    language: scope.language,
    unique: owned.reduce((acc, row) => acc + row.owned, 0),
    copies: owned.reduce((acc, row) => acc + row.copies, 0),
    duplicates: owned.reduce((acc, row) => acc + row.duplicates, 0),
    value,
    wanted,
    sets: bySet,
  }
}
