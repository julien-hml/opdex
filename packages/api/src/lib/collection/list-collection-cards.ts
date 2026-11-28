import { and, eq, gt, sql } from "drizzle-orm"
import type { Database } from "../../db"
import {
  cardPrintLocalizations,
  cardPrints,
  cards,
  collectionItems,
  sets,
  wantedItems,
} from "../../db/schema"
import { type CardLanguage, SET_KINDS } from "../cards/constants"
import { cardSummaryColumns } from "../sets/list-set-cards"
import { sortForSet } from "../sets/sort-for-set"

export const COLLECTION_VIEWS = ["cards", "duplicates", "wanted"] as const

export type CollectionView = (typeof COLLECTION_VIEWS)[number]

type ListCollectionCards = {
  userId: string
  language: CardLanguage
  // Cards: every print owned. Duplicates: owned more than once (the trade
  // List). Wanted: the prints the user is looking for, owned or not.
  view?: CollectionView
}

const columns = {
  ...cardSummaryColumns,
  setCode: sets.code,
  setKind: sets.kind,
}

const owned = (
  db: Database,
  {
    userId,
    language,
    duplicatesOnly,
  }: ListCollectionCards & {
    duplicatesOnly: boolean
  },
) =>
  db
    .select({ ...columns, quantity: collectionItems.quantity })
    .from(collectionItems)
    .innerJoin(
      cardPrintLocalizations,
      and(
        eq(cardPrintLocalizations.printId, collectionItems.printId),
        eq(cardPrintLocalizations.language, collectionItems.language),
      ),
    )
    .innerJoin(cardPrints, eq(cardPrints.id, collectionItems.printId))
    .innerJoin(cards, eq(cards.id, cardPrints.cardId))
    .innerJoin(sets, eq(sets.id, cardPrintLocalizations.setId))
    .where(
      and(
        eq(collectionItems.userId, userId),
        eq(collectionItems.language, language),
        ...(duplicatesOnly ? [gt(collectionItems.quantity, 1)] : []),
      ),
    )

const wanted = (db: Database, { userId, language }: ListCollectionCards) =>
  db
    .select({
      ...columns,
      quantity: sql<number>`coalesce(${collectionItems.quantity}, 0)`.mapWith(
        Number,
      ),
    })
    .from(wantedItems)
    .innerJoin(
      cardPrintLocalizations,
      and(
        eq(cardPrintLocalizations.printId, wantedItems.printId),
        eq(cardPrintLocalizations.language, wantedItems.language),
      ),
    )
    .innerJoin(cardPrints, eq(cardPrints.id, wantedItems.printId))
    .innerJoin(cards, eq(cards.id, cardPrints.cardId))
    .innerJoin(sets, eq(sets.id, cardPrintLocalizations.setId))
    .leftJoin(
      collectionItems,
      and(
        eq(collectionItems.userId, wantedItems.userId),
        eq(collectionItems.printId, wantedItems.printId),
        eq(collectionItems.language, wantedItems.language),
      ),
    )
    .where(
      and(eq(wantedItems.userId, userId), eq(wantedItems.language, language)),
    )

type Row = Awaited<ReturnType<typeof owned>>[number]

// Sets in the /sets order (kind, then code), each in collector-number order.
const groupBySet = (rows: Row[]) => {
  const bySet = new Map<string, Row[]>()

  for (const row of rows) {
    bySet.set(row.setCode, [...(bySet.get(row.setCode) ?? []), row])
  }

  return [...bySet.values()]
    .sort(
      ([a], [b]) =>
        SET_KINDS.indexOf(a.setKind) - SET_KINDS.indexOf(b.setKind) ||
        a.setCode.localeCompare(b.setCode, "en", { numeric: true }),
    )
    .flatMap((setRows) => sortForSet(setRows, setRows[0].setCode))
}

// The user's cards in one language, with the copies owned and their set,
// Ordered set by set.
export const listCollectionCards = async (
  db: Database,
  { view = "cards", ...scope }: ListCollectionCards,
) =>
  groupBySet(
    view === "wanted"
      ? await wanted(db, scope)
      : await owned(db, { ...scope, duplicatesOnly: view === "duplicates" }),
  )

export type CollectionCard = Awaited<
  ReturnType<typeof listCollectionCards>
>[number]
