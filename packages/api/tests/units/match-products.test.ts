import { describe, expect, it } from "vitest"
import {
  type CardmarketProduct,
  cardCodeFromProductName,
  matchProducts,
  toPriceRow,
} from "../../src/lib/prices/match-products"

const product = (
  idProduct: number,
  name: string,
  idExpansion = 1,
): CardmarketProduct => ({ idProduct, name, idExpansion })

const TRENDS: Record<number, number> = {
  10: 563,
  11: 2.11,
  12: 3696,
  20: 1,
}

const trendOf = (id: number) => TRENDS[id] ?? null

const prints = (...officialIds: string[]) =>
  officialIds.map((officialId) => ({ printId: officialId, officialId }))

describe("cardCodeFromProductName", () => {
  it("reads the card number between parentheses", () => {
    expect(cardCodeFromProductName("Shanks (OP01-120)")).toBe("OP01-120")
    expect(cardCodeFromProductName("Monkey.D.Luffy (P-001)")).toBe("P-001")
    expect(cardCodeFromProductName("DON!! (OP01)")).toBeNull()
  })
})

describe("matchProducts", () => {
  const products = [
    product(10, "Zoro (OP01-001)"),
    product(11, "Zoro (OP01-001)"),
    product(12, "Zoro (OP01-001)"),
    // Reprint in a later expansion.
    product(20, "Zoro (OP01-001)", 2),
  ]

  it("maps the base print to the cheapest product of the home expansion", () => {
    const matches = matchProducts(products, prints("OP01-001"), trendOf)

    expect(matches.get("OP01-001")).toBe(11)
  })

  it("maps parallels to the other products in creation order", () => {
    const matches = matchProducts(
      products,
      prints("OP01-001_p1", "OP01-001_p2"),
      trendOf,
    )

    expect(matches.get("OP01-001_p1")).toBe(10)
    expect(matches.get("OP01-001_p2")).toBe(12)
  })

  it("leaves reprints, extra parallels and unknown codes unpriced", () => {
    const matches = matchProducts(
      products,
      prints("OP01-001_r1", "OP01-001_p3", "OP99-001"),
      trendOf,
    )

    expect(matches.size).toBe(0)
  })
})

describe("toPriceRow", () => {
  it("stores euros as integer cents", () => {
    expect(
      toPriceRow({
        idProduct: 1,
        low: 0.8,
        trend: 2.11,
        avg1: null,
        avg7: 563.21,
        avg30: 0.1 + 0.2,
      }),
    ).toEqual({ low: 80, trend: 211, avg1: null, avg7: 56321, avg30: 30 })
  })
})
