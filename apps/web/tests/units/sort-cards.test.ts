import { describe, expect, it } from "vitest"
import { parseCardListSearch } from "@/lib/card-search"
import { sortCards } from "@/lib/sort-cards"

const card = (
  officialId: string,
  overrides: Partial<{
    name: string
    rarity: string
    colors: string[]
    price: number | null
    quantity: number
  }> = {},
) => ({
  officialId,
  name: officialId,
  rarity: "Common",
  colors: ["Red"],
  price: null as number | null,
  quantity: 1,
  ...overrides,
})

const ids = (cards: { officialId: string }[]) => cards.map((c) => c.officialId)

// In collector-number order, as the lists arrive.
const cards = [
  card("OP01-001", {
    name: "Zoro",
    rarity: "Leader",
    price: 200,
    quantity: 1,
  }),
  card("OP01-002", {
    name: "Ace",
    rarity: "SecretRare",
    colors: ["Green"],
    price: null,
    quantity: 3,
  }),
  card("OP01-003", {
    name: "Luffy",
    rarity: "Common",
    colors: ["Blue"],
    price: 50,
    quantity: 2,
  }),
  card("OP01-004", { name: "Nami", rarity: "Common", price: 200 }),
]

describe("sortCards", () => {
  it("keeps the collector-number order by default", () => {
    expect(ids(sortCards(cards, "number"))).toEqual(ids(cards))
  })

  it("sorts by price both ways, unpriced last, ties by number", () => {
    expect(ids(sortCards(cards, "price-desc"))).toEqual([
      "OP01-001",
      "OP01-004",
      "OP01-003",
      "OP01-002",
    ])
    expect(ids(sortCards(cards, "price-asc"))).toEqual([
      "OP01-003",
      "OP01-001",
      "OP01-004",
      "OP01-002",
    ])
  })

  it("sorts by name, color, rarity and copies owned", () => {
    expect(ids(sortCards(cards, "name"))).toEqual([
      "OP01-002",
      "OP01-003",
      "OP01-004",
      "OP01-001",
    ])
    // Colors in the filters' order: Red, Green, Blue…
    expect(ids(sortCards(cards, "color"))).toEqual([
      "OP01-001",
      "OP01-004",
      "OP01-002",
      "OP01-003",
    ])
    // Rarest first.
    expect(ids(sortCards(cards, "rarity"))).toEqual([
      "OP01-002",
      "OP01-001",
      "OP01-003",
      "OP01-004",
    ])
    expect(ids(sortCards(cards, "copies"))).toEqual([
      "OP01-002",
      "OP01-003",
      "OP01-001",
      "OP01-004",
    ])
  })

  it("does not change the list it sorts", () => {
    sortCards(cards, "name")

    expect(ids(cards)).toEqual(["OP01-001", "OP01-002", "OP01-003", "OP01-004"])
  })
})

describe("the sort in the URL", () => {
  it("keeps known sorts and leaves the default out", () => {
    expect(parseCardListSearch({ sort: "price-desc" })).toEqual({
      sort: "price-desc",
    })
    expect(parseCardListSearch({ sort: "copies" })).toEqual({ sort: "copies" })
    expect(parseCardListSearch({ sort: "number" })).toEqual({})
    expect(parseCardListSearch({ sort: "random" })).toEqual({})
  })
})
