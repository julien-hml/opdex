import { and, eq } from "drizzle-orm"
import type { Database } from "../../db"
import { cardPriceOverrides, cardPrices } from "../../db/schema"
import type { PriceMarket } from "./markets"

// Back to the automatic match: drops the admin's choice and the price it
// Gave (the next sync prices the print again, if it matches a product).
export const removePriceOverride = async (
  db: Database,
  { printId, market }: { printId: string; market: PriceMarket },
) => {
  await db
    .delete(cardPriceOverrides)
    .where(
      and(
        eq(cardPriceOverrides.printId, printId),
        eq(cardPriceOverrides.market, market),
      ),
    )
  await db
    .delete(cardPrices)
    .where(and(eq(cardPrices.printId, printId), eq(cardPrices.market, market)))
}
