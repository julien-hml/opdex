import { and, asc, eq, gt } from "drizzle-orm"
import type { Database } from "../../db"
import {
  cardPrintLocalizations,
  cardPrints,
  cards,
  collectionItems,
} from "../../db/schema"
import type { CardLanguage } from "../cards/constants"
import { cardSummaryColumns } from "../sets/list-set-cards"

type ListCollectionCards = {
  userId: string
  language: CardLanguage
  // Only prints owned more than once (the trade list).
  duplicatesOnly?: boolean
}

// The user's cards in one language, with the number of copies owned.
export const listCollectionCards = (
  db: Database,
  { userId, language, duplicatesOnly = false }: ListCollectionCards,
) =>
  db
    .select({ ...cardSummaryColumns, quantity: collectionItems.quantity })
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
    .where(
      and(
        eq(collectionItems.userId, userId),
        eq(collectionItems.language, language),
        ...(duplicatesOnly ? [gt(collectionItems.quantity, 1)] : []),
      ),
    )
    .orderBy(asc(cards.code), asc(cardPrints.officialId))

export type CollectionCard = Awaited<
  ReturnType<typeof listCollectionCards>
>[number]
