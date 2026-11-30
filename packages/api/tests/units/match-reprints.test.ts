import { describe, expect, it } from "vitest"
import type { CardmarketProduct } from "../../src/lib/prices/code-products"
import { matchProducts } from "../../src/lib/prices/match-products"

const product = (
  idProduct: number,
  name: string,
  idExpansion = 1,
): CardmarketProduct => ({ idProduct, name, idExpansion })

// Expansion 1 is the home expansion of OP01-001; 2 holds a reprint set's own
// Cards (EB05-…) and its reprints of OP01-001: the base art (cheapest), a new
// Parallel, the manga art.
const reprintSet = [
  product(10, "Zoro (OP01-001)"),
  product(11, "Zoro (OP01-001)"),
  product(12, "Zoro (OP01-001)"),
  product(20, "Zoro (OP01-001)", 2),
  product(23, "Zoro (OP01-001)", 2),
  product(24, "Zoro (OP01-001)", 2),
  product(21, "Nami (EB05-001)", 2),
  product(22, "Nami (EB05-002)", 2),
]

const TRENDS: Record<number, number> = {
  10: 563,
  11: 2.11,
  12: 3696,
  20: 1,
  23: 50,
  24: 3000,
}

const reprintOptions = {
  trendOf: (id: number) => TRENDS[id] ?? null,
  marketOfExpansion: () => "en" as const,
}

const prints = (...officialIds: string[]) =>
  officialIds.map((officialId) => ({
    printId: officialId,
    officialId,
    market: "en" as const,
    setId: "PRB-01",
  }))

const own = prints("EB05-001", "EB05-002")

const productOf = (
  matches: ReturnType<typeof matchProducts>,
  printId: string,
) => matches.find((match) => match.printId === printId)?.idProduct

describe("in a reprint set (PRB-01)", () => {
  it("prices reprints by their place: base art, parallels, other arts", () => {
    const matches = matchProducts(
      reprintSet,
      [...prints("OP01-001_r2", "OP01-001_p5", "OP01-001_r1"), ...own],
      reprintOptions,
    )

    expect(productOf(matches, "OP01-001_r1")).toBe(20)
    expect(productOf(matches, "OP01-001_p5")).toBe(23)
    expect(productOf(matches, "OP01-001_r2")).toBe(24)
  })

  it("leaves reprints unpriced when the products do not add up", () => {
    const matches = matchProducts(
      reprintSet,
      [
        ...prints("OP01-001_r1", "OP01-001_r2", "OP01-001_r3"),
        ...prints("OP01-001_p5"),
        ...own,
      ],
      reprintOptions,
    )

    expect(productOf(matches, "OP01-001_r1")).toBeUndefined()
    expect(productOf(matches, "OP01-001_r2")).toBeUndefined()
    expect(productOf(matches, "OP01-001_p5")).toBe(20)
  })

  it("sets French-only prints aside to make them add up", () => {
    const matches = matchProducts(
      reprintSet,
      [
        ...prints("OP01-001_r1", "OP01-001_p5", "OP01-001_r2"),
        ...prints("OP01-001_p2").map((ref) => ({
          ...ref,
          language: "fr" as const,
        })),
        ...own,
      ],
      reprintOptions,
    )

    expect(productOf(matches, "OP01-001_r1")).toBe(20)
    expect(productOf(matches, "OP01-001_r2")).toBe(24)
    // By its number in the home expansion.
    expect(productOf(matches, "OP01-001_p2")).toBe(12)
  })
})
