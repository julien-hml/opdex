import { describe, expect, it } from "vitest"
import { filterCards, hasActiveFilters } from "@/lib/filter-cards"

const card = (
  overrides: Partial<Parameters<typeof filterCards>[0][number]>,
) => ({
  name: "Monkey.D.Luffy",
  officialId: "OP09-001",
  rarity: "Leader",
  category: "Leader",
  colors: ["Red"],
  setCode: "OP-09",
  ...overrides,
})

const cards = [
  card({}),
  card({
    name: "Nico Robin",
    officialId: "OP09-062",
    rarity: "SuperRare",
    category: "Character",
    colors: ["Purple", "Black"],
  }),
  card({ name: "Énel", officialId: "ST01-004", setCode: "ST-01" }),
]

const ids = (list: typeof cards) => list.map((c) => c.officialId)

describe("filterCards", () => {
  it("keeps everything without filters", () => {
    expect(filterCards(cards, {})).toEqual(cards)
  })

  it("matches the name (case and accents ignored) or the number", () => {
    expect(ids(filterCards(cards, { q: "robin" }))).toEqual(["OP09-062"])
    expect(ids(filterCards(cards, { q: "enel" }))).toEqual(["ST01-004"])
    expect(ids(filterCards(cards, { q: "op09" }))).toEqual([
      "OP09-001",
      "OP09-062",
    ])
  })

  it("combines set, color, category and rarity", () => {
    expect(ids(filterCards(cards, { set: "ST-01" }))).toEqual(["ST01-004"])
    expect(ids(filterCards(cards, { color: "Black" }))).toEqual(["OP09-062"])
    expect(
      ids(filterCards(cards, { category: "Leader", set: "OP-09" })),
    ).toEqual(["OP09-001"])
    expect(ids(filterCards(cards, { rarity: "SuperRare" }))).toEqual([
      "OP09-062",
    ])
  })
})

describe("hasActiveFilters", () => {
  it("is true once any filter is set", () => {
    expect(hasActiveFilters({})).toBe(false)
    expect(hasActiveFilters({ color: "Red" })).toBe(true)
  })
})
