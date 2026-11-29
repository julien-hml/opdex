import { and, eq, gt } from "drizzle-orm"
import type { Database } from "../../db"
import {
  cardPrintLocalizations,
  cardPrints,
  cards,
  collectionItems,
  sets,
} from "../../db/schema"
import { type CardLanguage, SET_KINDS } from "../cards/constants"
import { cardSummaryColumns } from "../sets/list-set-cards"
import { sortForSet } from "../sets/sort-for-set"

export const COLLECTION_VIEWS = ["cards", "duplicates"] as const

export type CollectionView = (typeof COLLECTION_VIEWS)[number]

type ListCollectionCards = {
  userId: string
  language: CardLanguage
  // Cards: every print owned. Duplicates: owned more than once (the trade
  // List).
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
    await owned(db, { ...scope, duplicatesOnly: view === "duplicates" }),
  )

export type CollectionCard = Awaited<
  ReturnType<typeof listCollectionCards>
>[number]
