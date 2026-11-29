import { and, eq, sql } from "drizzle-orm"
import type { Database } from "../../db"
import {
  cardPrices,
  cardPrintLocalizations,
  collectionItems,
  sets,
} from "../../db/schema"
import type { CardLanguage } from "../cards/constants"
import { marketOf } from "../prices/markets"

// Cardmarket trend value of the copies owned in one set and language, in
// Cents (unpriced prints count 0). The set is the one the language released
// The print in, as on the set page.
export const getSetValue = async (
  db: Database,
  {
    userId,
    language,
    setCode,
  }: { userId: string; language: CardLanguage; setCode: string },
) => {
  const [row] = await db
    .select({
      value:
        sql<number>`coalesce(sum(${cardPrices.trend} * ${collectionItems.quantity}), 0)`.mapWith(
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
    .innerJoin(sets, eq(sets.id, cardPrintLocalizations.setId))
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
        eq(sets.code, setCode),
      ),
    )

  return row.value
}
