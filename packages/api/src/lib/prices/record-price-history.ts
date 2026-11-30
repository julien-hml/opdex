import { and, inArray, sql } from "drizzle-orm"
import type { Database } from "../../db"
import { cardPriceHistory } from "../../db/schema"
import type { PriceMarket } from "./markets"

type PricePoint = {
  printId: string
  market: PriceMarket
  trend: number | null
  low: number | null
}

const BATCH_SIZE = 1000

// The latest history row of each print and market.
const latestRows = async (db: Database, printIds: string[] | undefined) => {
  const rows = await db
    .selectDistinctOn([cardPriceHistory.printId, cardPriceHistory.market], {
      printId: cardPriceHistory.printId,
      market: cardPriceHistory.market,
      pricedOn: cardPriceHistory.pricedOn,
      trend: cardPriceHistory.trend,
    })
    .from(cardPriceHistory)
    .where(
      and(...(printIds ? [inArray(cardPriceHistory.printId, printIds)] : [])),
    )
    .orderBy(
      cardPriceHistory.printId,
      cardPriceHistory.market,
      sql`${cardPriceHistory.pricedOn} desc`,
    )

  return new Map(rows.map((row) => [`${row.printId}:${row.market}`, row]))
}

// Adds the day's trends to the price history: a row when the trend changed
// Since the latest one (or for a first price), the day's row replaced when
// The same guide day is synced again. Unpriced points are skipped.
export const recordPriceHistory = async (
  db: Database,
  points: PricePoint[],
  { pricedOn, printIds }: { pricedOn: string; printIds?: string[] },
) => {
  const latest = await latestRows(db, printIds)
  const rows = points.flatMap(({ printId, market, trend, low }) => {
    const last = latest.get(`${printId}:${market}`)
    const changed = !last || last.pricedOn === pricedOn || last.trend !== trend

    return trend !== null && changed
      ? [{ printId, market, pricedOn, trend, low }]
      : []
  })

  for (let start = 0; start < rows.length; start += BATCH_SIZE) {
    // eslint-disable-next-line no-await-in-loop
    await db
      .insert(cardPriceHistory)
      .values(rows.slice(start, start + BATCH_SIZE))
      .onConflictDoUpdate({
        target: [
          cardPriceHistory.printId,
          cardPriceHistory.market,
          cardPriceHistory.pricedOn,
        ],
        set: { trend: sql`excluded.trend`, low: sql`excluded.low` },
      })
  }

  return rows.length
}
