import { and, asc, eq, gte } from "drizzle-orm"
import type { Database } from "../../db"
import { cardPriceHistory, cardPrices } from "../../db/schema"
import type { CardLanguage } from "../cards/constants"
import { marketOf } from "./markets"

// How far back the chart goes.
const HISTORY_DAYS = 365

// A print's trend over the last year in the market of the language, oldest
// First, ending on the latest price guide day: the history only stores the
// Days the trend changed, so the current price closes the line.
export const getPriceHistory = async (
  db: Database,
  {
    printId,
    language,
    today = new Date(),
  }: { printId: string; language: CardLanguage; today?: Date },
) => {
  const market = marketOf(language)
  const since = new Date(today.getTime() - HISTORY_DAYS * 86_400_000)
    .toISOString()
    .slice(0, 10)
  const [points, currents] = await Promise.all([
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
          gte(cardPriceHistory.pricedOn, since),
        ),
      )
      .orderBy(asc(cardPriceHistory.pricedOn)),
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
  const last = points.at(-1)
  const current = currents.at(0)

  if (!last || typeof current?.trend !== "number") {
    return points
  }

  const day = current.pricedAt.toISOString().slice(0, 10)

  return day > last.date
    ? [...points, { date: day, trend: current.trend, low: current.low }]
    : points
}
