import { beforeEach, describe, expect, it } from "vitest"
import {
  COLORS,
  type Color,
  RARITY_SORT_ORDER,
  type Rarity,
} from "../../src/lib/cards/constants"
import { type CardSearch, searchCards } from "../../src/lib/cards/search-cards"
import { seedFixtureCatalog } from "../helpers/catalog"
import { db, useTestDb } from "../helpers/db"
import { syncFixturePrices } from "../helpers/prices"

const search = (overrides: Partial<CardSearch> = {}) =>
  searchCards(db, { language: "en", page: 1, pageSize: 500, ...overrides })

const sorted = <T>(list: T[], compare: (a: T, b: T) => number) =>
  [...list].sort(compare)

useTestDb()

describe("searchCards sorts", () => {
  beforeEach(() => seedFixtureCatalog(db))

  it("sorts by price, unpriced cards last", async () => {
    await syncFixturePrices(db)

    for (const language of ["en", "jp"] as const) {
      // eslint-disable-next-line no-await-in-loop
      const [desc, asc] = await Promise.all(
        (["price-desc", "price-asc"] as const).map(async (sort) =>
          (await search({ language, sort })).items.map((card) => card.price),
        ),
      )
      const priced = (list: (number | null)[]) =>
        list.filter((price) => price !== null)
      const unpriced = (list: (number | null)[]) =>
        list.filter((price) => price === null)

      expect(desc).toEqual([
        ...sorted(priced(desc), (a, b) => b - a),
        ...unpriced(desc),
      ])
      expect(asc).toEqual([
        ...sorted(priced(asc), (a, b) => a - b),
        ...unpriced(asc),
      ])
    }
  })

  it("sorts by name, color and rarity, then by number", async () => {
    const { items: byName } = await search({ sort: "name" })
    const names = byName.map((card) => card.name)

    expect(names).toEqual(sorted(names, (a, b) => (a < b ? -1 : Number(a > b))))

    const { items: byColor } = await search({ sort: "color" })
    const firstColors = byColor.map((card) =>
      COLORS.indexOf(card.colors[0] as Color),
    )

    expect(firstColors).toEqual(sorted(firstColors, (a, b) => a - b))

    const { items: byRarity } = await search({ sort: "rarity" })
    const ranks = byRarity.map((card) =>
      RARITY_SORT_ORDER.indexOf(card.rarity as Rarity),
    )

    expect(ranks).toEqual(sorted(ranks, (a, b) => a - b))

    // Ties keep the collector-number order.
    const leaders = byRarity
      .filter((card) => card.rarity === "Leader")
      .map((card) => card.officialId)

    expect(leaders).toEqual(sorted(leaders, (a, b) => a.localeCompare(b)))
  })
})
