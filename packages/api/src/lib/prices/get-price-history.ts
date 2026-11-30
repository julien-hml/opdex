import { and, desc, eq } from "drizzle-orm"
import type { Database } from "../../db"
import { cardPriceHistory, cardPrices } from "../../db/schema"
import type { CardLanguage } from "../cards/constants"
import { marketOf } from "./markets"

// How many prices the chart shows, as Cardmarket's: the latest ones, ten
// Days in a row or a few months apart.
const PRICE_HISTORY_POINTS = 10

// A print's latest trend prices in the market of the language, oldest first,
// Ending on the latest price guide day: the history only stores the days the
// Trend changed, so the current price closes the series.
export const getPriceHistory = async (
  db: Database,
  { printId, language }: { printId: string; language: CardLanguage },
) => {
  const market = marketOf(language)
  const [latest, currents] = await Promise.all([
    db
      .select({
        date: cardPriceHistory.pricedOn,
        trend: cardPriceHistory.trend,
        low: cardPriceHistory.low,
      })
      .from(cardPriceHistory)
      .where(
        and(
          eq(cardPriceHistory.printId, printId),
          eq(cardPriceHistory.market, market),
        ),
      )
      .orderBy(desc(cardPriceHistory.pricedOn))
      .limit(PRICE_HISTORY_POINTS),
    db
      .select({
        pricedAt: cardPrices.pricedAt,
        trend: cardPrices.trend,
        low: cardPrices.low,
      })
      .from(cardPrices)
      .where(
        and(eq(cardPrices.printId, printId), eq(cardPrices.market, market)),
      ),
  ])
  const points = [...latest].reverse()
  const last = points.at(-1)
  const current = currents.at(0)

  if (!last || typeof current?.trend !== "number") {
    return points
  }

  const day = current.pricedAt.toISOString().slice(0, 10)

  return day > last.date
    ? [...points, { date: day, trend: current.trend, low: current.low }].slice(
        -PRICE_HISTORY_POINTS,
      )
    : points
}
