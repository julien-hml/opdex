import { type SQL, and, gte, lt, sql } from "drizzle-orm"
import { cardPrices, cardPrintLocalizations, cardPrints } from "../../db/schema"
import { PRICE_RANGES, type PriceRange } from "../cards/constants"

// Cardmarket trend of a print in the market of the row's language (Japanese
// Copies in the Japanese one, English and French ones in the English one), in
// Euro cents, null when unpriced.
export const cardTrend = sql<number | null>`(
  select ${cardPrices.trend} from ${cardPrices}
  where ${cardPrices.printId} = ${cardPrints.id}
    and ${cardPrices.market} =
      case when ${cardPrintLocalizations.language} = 'jp' then 'jp' else 'en' end
)`

// Rows whose trend falls in the range (unpriced ones never do).
export const trendIn = (range: PriceRange): SQL | undefined => {
  const { min, max } = PRICE_RANGES[range]

  return max === null
    ? gte(cardTrend, min)
    : and(gte(cardTrend, min), lt(cardTrend, max))
}
