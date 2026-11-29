import { eq } from "drizzle-orm"
import { beforeEach, describe, expect, it } from "vitest"
import { cardPrints } from "../../src/db/schema"
import { getCard } from "../../src/lib/cards/get-card"
import { type CardSearch, searchCards } from "../../src/lib/cards/search-cards"
import { seedFixtureCatalog } from "../helpers/catalog"
import { db, useTestDb } from "../helpers/db"
import { syncFixturePrices } from "../helpers/prices"

const search = (overrides: Partial<CardSearch> = {}) =>
  searchCards(db, { language: "en", page: 1, pageSize: 500, ...overrides })

const printIdOf = async (officialId: string) => {
  const [print] = await db
    .select()
    .from(cardPrints)
    .where(eq(cardPrints.officialId, officialId))

  return print.id
}

// Once per file: it closes the shared client after the last test.
useTestDb()

describe("searchCards", () => {
  beforeEach(() => seedFixtureCatalog(db))

  it("searches names in the requested language", async () => {
    const english = await search({ q: "shanks" })
    const french = await search({ q: "shanks", language: "fr" })

    expect(english.items.length).toBeGreaterThan(0)
    expect(english.items.every((c) => /shanks/iu.test(c.name))).toBe(true)
    expect(french.items.every((c) => c.language === "fr")).toBe(true)
  })

  it("searches by card number", async () => {
    const { items } = await search({ q: "OP09-001" })

    expect(items.map((c) => c.officialId)).toContain("OP09-001_p1")
  })

  it("treats % and _ as literal characters", async () => {
    expect((await search({ q: "%" })).total).toBe(0)
  })

  it("filters by set, color, category and rarity", async () => {
    const { items } = await search({
      set: "OP-09",
      color: "Red",
      category: "Leader",
      rarity: "Leader",
    })

    expect(items.length).toBeGreaterThan(0)
    expect(
      items.every((c) => c.colors.includes("Red") && c.category === "Leader"),
    ).toBe(true)
  })

  it("lists the Cardmarket trend and filters by price range", async () => {
    await syncFixturePrices(db)
    const all = await search({ set: "OP-01" })
    const cheap = await search({ set: "OP-01", price: "under-1" })
    const dear = await search({ set: "OP-01", price: "100-plus" })
    // OP01-001_p1 trends at €563.21 in the fixture price guide.
    const parallel = all.items.find((card) => card.officialId === "OP01-001_p1")

    expect(parallel?.price).toBe(56321)
    expect(dear.items.map((card) => card.officialId)).toContain("OP01-001_p1")
    expect(cheap.items.length).toBeGreaterThan(0)
    expect(
      [...cheap.items, ...dear.items].every(
        (card) =>
          card.price !== null && (card.price < 100 || card.price >= 10_000),
      ),
    ).toBe(true)
    expect(cheap.total + dear.total).toBeLessThan(all.total)
  })

  it("paginates", async () => {
    const all = await search()
    const first = await search({ pageSize: 10 })
    const second = await search({ pageSize: 10, page: 2 })

    expect(first.items).toHaveLength(10)
    expect(first.nextPage).toBe(2)
    expect(first.total).toBe(all.total)
    expect(second.items[0]).toEqual(all.items[10])
    expect((await search({ pageSize: all.total })).nextPage).toBeNull()
  })
})

describe("getCard", () => {
  beforeEach(() => seedFixtureCatalog(db))

  it("returns a print with stats, languages and sibling prints", async () => {
    const card = await getCard(db, {
      printId: await printIdOf("OP09-001"),
      language: "fr",
    })

    expect(card).toMatchObject({
      officialId: "OP09-001",
      setCode: "OP-09",
      category: "Leader",
      localization: { language: "fr", name: "Shanks" },
    })
    expect(card?.languages.sort()).toEqual(["en", "fr", "jp"])
    expect(card?.prints.map((p) => p.officialId)).toEqual([
      "OP09-001",
      "OP09-001_p1",
    ])
  })

  it("falls back to another language when the print is not localized", async () => {
    const card = await getCard(db, {
      printId: await printIdOf("OP01-001"),
      language: "fr",
    })

    expect(card?.localization?.language).not.toBe("fr")
    expect(card?.languages).not.toContain("fr")
  })

  it("returns null for an unknown print", async () => {
    expect(
      await getCard(db, {
        printId: "00000000-0000-4000-8000-000000000000",
        language: "en",
      }),
    ).toBeNull()
  })
})
