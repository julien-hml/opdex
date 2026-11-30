import { eq } from "drizzle-orm"
import { beforeEach, describe, expect, it } from "vitest"
import { fixtureCatalog } from "../../scripts/cardmarket-fixture"
import { cardPriceHistory, cardPrints } from "../../src/db/schema"
import { getPriceHistory } from "../../src/lib/prices/get-price-history"
import { syncPrices } from "../../src/lib/prices/sync-prices"
import { seedFixtureCatalog } from "../helpers/catalog"
import { db, useTestDb } from "../helpers/db"

// OP01-001_p1 (English) is product 690369 in the fixture guide.
const PRODUCT = 690369

// The fixture catalog on another day, the product's trend changed or not.
const catalogOn =
  (day: string, trend: number | null = null) =>
  async () => {
    const catalog = await fixtureCatalog()

    return {
      ...catalog,
      createdAt: `${day}T02:46:55+0100`,
      priceGuides: catalog.priceGuides.map((guide) =>
        guide.idProduct === PRODUCT && trend !== null
          ? { ...guide, trend }
          : guide,
      ),
    }
  }

const printIdOf = async (officialId: string) => {
  const [print] = await db
    .select()
    .from(cardPrints)
    .where(eq(cardPrints.officialId, officialId))

  return print.id
}

const rowsOf = (printId: string) =>
  db
    .select()
    .from(cardPriceHistory)
    .where(eq(cardPriceHistory.printId, printId))
    .orderBy(cardPriceHistory.market, cardPriceHistory.pricedOn)

useTestDb()

beforeEach(() => seedFixtureCatalog(db))

describe("price history", () => {
  it("stores a first price, then only the days the trend changed", async () => {
    const printId = await printIdOf("OP01-001_p1")
    const english = async () =>
      (await rowsOf(printId)).filter((row) => row.market === "en")

    await syncPrices(db, catalogOn("2026-11-20"))
    // Synced again the same day: no second row.
    await syncPrices(db, catalogOn("2026-11-20"))
    // Unchanged trend the next day: no row.
    await syncPrices(db, catalogOn("2026-11-21"))
    // Changed trend: a row.
    await syncPrices(db, catalogOn("2026-11-22", 600))

    expect(
      (await english()).map(({ pricedOn, trend }) => ({ pricedOn, trend })),
    ).toEqual([
      { pricedOn: "2026-11-20", trend: 56_321 },
      { pricedOn: "2026-11-22", trend: 60_000 },
    ])
  })

  it("replaces the day's row when the same day is synced again", async () => {
    const printId = await printIdOf("OP01-001_p1")

    await syncPrices(db, catalogOn("2026-11-20"))
    await syncPrices(db, catalogOn("2026-11-20", 700))

    expect(
      (await rowsOf(printId))
        .filter((row) => row.market === "en")
        .map((row) => row.trend),
    ).toEqual([70_000])
  })

  it("reads the latest prices in the language's market, up to the latest guide day", async () => {
    const printId = await printIdOf("OP01-001_p1")

    await syncPrices(db, catalogOn("2026-11-20"))
    await syncPrices(db, catalogOn("2026-11-22", 600))
    // Unchanged since: no row, but the series still ends on this day.
    await syncPrices(db, catalogOn("2026-11-25", 600))

    expect(await getPriceHistory(db, { printId, language: "fr" })).toEqual([
      expect.objectContaining({ date: "2026-11-20", trend: 56_321 }),
      expect.objectContaining({ date: "2026-11-22", trend: 60_000 }),
      expect.objectContaining({ date: "2026-11-25", trend: 60_000 }),
    ])
  })

  it("keeps the 10 latest prices, however far apart", async () => {
    const printId = await printIdOf("OP01-001_p1")
    // 12 changes: two in January, then ten in November.
    const days = [
      "2026-01-05",
      "2026-01-20",
      ...Array.from(
        { length: 10 },
        (_, index) => `2026-11-${String(index + 10).padStart(2, "0")}`,
      ),
    ]

    for (const [index, day] of days.entries()) {
      // eslint-disable-next-line no-await-in-loop
      await syncPrices(db, catalogOn(day, 500 + index))
    }

    const points = await getPriceHistory(db, { printId, language: "en" })

    expect(points.map((point) => point.date)).toEqual(days.slice(-10))
    expect(points.at(-1)?.trend).toBe(51_100)
  })
})
