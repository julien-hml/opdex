import { eq } from "drizzle-orm"
import { beforeEach, describe, expect, it } from "vitest"
import { cardPrices, cardPrints } from "../../src/db/schema"
import { getCard } from "../../src/lib/cards/get-card"
import { getCollectionSummary } from "../../src/lib/collection/get-collection-summary"
import { getSetValue } from "../../src/lib/collection/get-set-value"
import { setQuantity } from "../../src/lib/collection/set-quantity"
import { signIn } from "../helpers/auth"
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

useTestDb()

beforeEach(() => seedFixtureCatalog(db))

describe("syncPrices", () => {
  it("prices base prints and parallels from the Cardmarket guide", async () => {
    const result = await syncFixturePrices(db)

    expect(result.priced).toBeGreaterThan(0)
    // At most one price per print and market (en, jp).
    expect(result.priced).toBeLessThanOrEqual(result.prints * 2)

    const card = await getCard(db, {
      printId: await printIdOf("OP01-001_p1"),
      language: "en",
    })

    expect(card?.price).toMatchObject({
      cardmarketProductId: 690369,
      cardmarketPath: "Products/Singles/Romance-Dawn/Roronoa-Zoro-OP01-001-V2",
      trend: 56321,
    })
  })

  it("prices Japanese copies from the Japanese expansion", async () => {
    await syncFixturePrices(db)
    const printId = await printIdOf("OP09-001_p1")
    const priceIn = async (language: "en" | "jp" | "fr") =>
      (await getCard(db, { printId, language }))?.price

    // Expansion 5887 sells "(Non-English)" boosters, 5755 the English ones.
    // Japanese "(Non-English)" expansion: its address from the fixed list.
    expect(await priceIn("jp")).toMatchObject({
      cardmarketProductId: 786302,
      cardmarketPath:
        "Products/Singles/Emperors-in-the-New-World-Non-English/Shanks-OP09-001-V2",
      trend: 1501,
    })
    expect(await priceIn("en")).toMatchObject({
      cardmarketProductId: 802859,
      trend: 2565,
    })
    expect(await priceIn("fr")).toMatchObject({ cardmarketProductId: 802859 })
  })

  it("writes only the given prints, in every market", async () => {
    const printId = await printIdOf("OP09-001_p1")

    const result = await syncFixturePrices(db, { printIds: [printId] })

    expect(result).toMatchObject({ prints: 1, priced: 2 })

    const rows = await db.select().from(cardPrices)

    expect(rows.map((row) => [row.printId, row.market]).sort()).toEqual([
      [printId, "en"],
      [printId, "jp"],
    ])
  })

  it("is idempotent", async () => {
    await syncFixturePrices(db)
    const before = await db.select().from(cardPrices)

    await syncFixturePrices(db)

    expect(await db.select().from(cardPrices)).toHaveLength(before.length)
  })

  it("leaves unmatched prints without price", async () => {
    await syncFixturePrices(db)

    const card = await getCard(db, {
      printId: await printIdOf("OP01-001_p2"),
      language: "en",
    })

    expect(card?.price).toBeNull()
  })
})

describe("collection value", () => {
  it("sums the trend price of every copy owned", async () => {
    await syncFixturePrices(db)
    const userId = (await signIn(db)).user.id

    await setQuantity(db, {
      userId,
      printId: await printIdOf("OP01-001"),
      language: "en",
      quantity: 2,
    })
    await setQuantity(db, {
      userId,
      printId: await printIdOf("OP01-001_p1"),
      language: "en",
      quantity: 1,
    })

    const summary = await getCollectionSummary(db, { userId, language: "en" })

    expect(summary.value).toBe(2 * 211 + 56321)
    // The same copies, valued per set: all in OP-01.
    expect(
      await getSetValue(db, { userId, language: "en", setCode: "OP-01" }),
    ).toBe(2 * 211 + 56321)
    expect(
      await getSetValue(db, { userId, language: "en", setCode: "OP-09" }),
    ).toBe(0)
  })
})
