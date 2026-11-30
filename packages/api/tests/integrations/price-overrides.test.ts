import { eq } from "drizzle-orm"
import { beforeEach, describe, expect, it } from "vitest"
import { cardPrints } from "../../src/db/schema"
import { getCard } from "../../src/lib/cards/get-card"
import { getPriceOverride } from "../../src/lib/prices/get-price-override"
import { removePriceOverride } from "../../src/lib/prices/remove-price-override"
import { setPriceOverride } from "../../src/lib/prices/set-price-override"
import { seedFixtureCatalog } from "../helpers/catalog"
import { db, useTestDb } from "../helpers/db"
import { syncFixturePrices } from "../helpers/prices"

const printIdOf = async (officialId: string) => {
  const [print] = await db
    .select()
    .from(cardPrints)
    .where(eq(cardPrints.officialId, officialId))

  return print.id
}

const PROMO_PATH =
  "Products/Singles/Premium-Card-Collection-25th-Edition/Roronoa-Zoro-OP01-001"

useTestDb()

beforeEach(() => seedFixtureCatalog(db))

describe("price overrides", () => {
  it("prices a print from the product an admin chose, at every sync", async () => {
    const printId = await printIdOf("OP01-001_p1")

    await setPriceOverride(db, {
      printId,
      market: "jp",
      cardmarketProductId: 698917,
      cardmarketPath: PROMO_PATH,
    })
    await syncFixturePrices(db)
    await syncFixturePrices(db)

    expect(
      (await getCard(db, { printId, language: "jp" }))?.price,
    ).toMatchObject({
      cardmarketProductId: 698917,
      cardmarketPath: PROMO_PATH,
      trend: 6286,
      manual: true,
    })
    // The other market keeps its automatic match.
    expect(
      (await getCard(db, { printId, language: "en" }))?.price,
    ).toMatchObject({ cardmarketProductId: 690369, manual: false })
    expect(await getPriceOverride(db, { printId, market: "jp" })).toEqual({
      code: "OP01-001",
      chosen: { idProduct: 698917, path: PROMO_PATH },
    })
  })

  it("replaces an earlier choice", async () => {
    const printId = await printIdOf("OP01-001_p1")
    const choose = (cardmarketProductId: number) =>
      setPriceOverride(db, {
        printId,
        market: "jp",
        cardmarketProductId,
        cardmarketPath: null,
      })

    await choose(698917)
    await choose(894425)
    await syncFixturePrices(db, { printIds: [printId] })

    expect(
      (await getCard(db, { printId, language: "jp" }))?.price,
    ).toMatchObject({ cardmarketProductId: 894425, trend: 1565 })
  })

  it("goes back to the automatic match once removed", async () => {
    const printId = await printIdOf("OP01-001_p1")

    await setPriceOverride(db, {
      printId,
      market: "en",
      cardmarketProductId: 690368,
      cardmarketPath: null,
    })
    await syncFixturePrices(db)
    await removePriceOverride(db, { printId, market: "en" })

    expect((await getCard(db, { printId, language: "en" }))?.price).toBeNull()

    await syncFixturePrices(db, { printIds: [printId] })

    expect(
      (await getCard(db, { printId, language: "en" }))?.price,
    ).toMatchObject({ cardmarketProductId: 690369, manual: false })
    expect(await getPriceOverride(db, { printId, market: "en" })).toEqual({
      code: "OP01-001",
      chosen: null,
    })
  })

  it("knows no print that does not exist", async () => {
    expect(
      await getPriceOverride(db, {
        printId: "0c8f6a52-3c1a-4c55-9c84-6a3e5f0d2b11",
        market: "en",
      }),
    ).toBeNull()
  })
})
