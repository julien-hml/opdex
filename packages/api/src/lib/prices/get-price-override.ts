import { and, eq } from "drizzle-orm"
import type { Database } from "../../db"
import { cardPriceOverrides, cardPrints, cards } from "../../db/schema"
import type { PriceMarket } from "./markets"

// A print's card number and the Cardmarket product an admin chose for it in
// One market (null: the automatic match); null when the print does not exist.
export const getPriceOverride = async (
  db: Database,
  { printId, market }: { printId: string; market: PriceMarket },
) => {
  const row = (
    await db
      .select({
        code: cards.code,
        idProduct: cardPriceOverrides.cardmarketProductId,
        path: cardPriceOverrides.cardmarketPath,
      })
      .from(cardPrints)
      .innerJoin(cards, eq(cards.id, cardPrints.cardId))
      .leftJoin(
        cardPriceOverrides,
        and(
          eq(cardPriceOverrides.printId, cardPrints.id),
          eq(cardPriceOverrides.market, market),
        ),
      )
      .where(eq(cardPrints.id, printId))
      .limit(1)
  ).at(0)

  return row
    ? {
        code: row.code,
        chosen:
          row.idProduct === null
            ? null
            : { idProduct: row.idProduct, path: row.path },
      }
    : null
}
