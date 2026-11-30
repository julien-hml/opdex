import type { Database } from "../../db"
import { cardPriceOverrides } from "../../db/schema"
import type { PriceMarket } from "./markets"

// An admin's choice of a print's Cardmarket product in one market (replaces
// The previous one).
export const setPriceOverride = async (
  db: Database,
  override: {
    printId: string
    market: PriceMarket
    cardmarketProductId: number
    cardmarketPath: string | null
  },
) => {
  await db
    .insert(cardPriceOverrides)
    .values(override)
    .onConflictDoUpdate({
      target: [cardPriceOverrides.printId, cardPriceOverrides.market],
      set: {
        cardmarketProductId: override.cardmarketProductId,
        cardmarketPath: override.cardmarketPath,
        updatedAt: new Date(),
      },
    })
}
