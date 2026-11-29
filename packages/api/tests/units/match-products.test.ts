import { describe, expect, it } from "vitest"
import {
  type CardmarketProduct,
  cardCodeFromProductName,
} from "../../src/lib/prices/code-products"
import { matchProducts, toPriceRow } from "../../src/lib/prices/match-products"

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
  30: 25.65,
  31: 0.07,
}

// Expansion 3 is the Japanese one ("(Non-English)" sealed products).
const options = {
  trendOf: (id: number) => TRENDS[id] ?? null,
  marketOfExpansion: (id: number) =>
    id === 3 ? ("jp" as const) : ("en" as const),
}

// The prints of one set (OP-01 unless said), sold in both markets.
const prints = (...officialIds: string[]) =>
  officialIds.flatMap((officialId) =>
    (["en", "jp"] as const).map((market) => ({
      printId: officialId,
      officialId,
      market,
      setId: "OP-01",
    })),
  )

const inSet = (setId: string, refs: ReturnType<typeof prints>) =>
  refs.map((ref) => ({ ...ref, setId }))

const productOf = (
  matches: ReturnType<typeof matchProducts>,
  printId: string,
  market = "en",
) =>
  matches.find((match) => match.printId === printId && match.market === market)
    ?.idProduct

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
    const matches = matchProducts(products, prints("OP01-001"), options)

    expect(productOf(matches, "OP01-001")).toBe(11)
  })

  it("maps parallels to the other products in creation order", () => {
    const matches = matchProducts(
      products,
      prints("OP01-001_p1", "OP01-001_p2"),
      options,
    )

    expect(productOf(matches, "OP01-001_p1")).toBe(10)
    expect(productOf(matches, "OP01-001_p2")).toBe(12)
  })

  it("prices the Japanese copies from the Japanese expansion", () => {
    // Like OP-09: the Japanese expansion was created first.
    const matches = matchProducts(
      [
        product(31, "Shanks (OP09-001)", 3),
        product(32, "Shanks (OP09-001)", 3),
        product(40, "Shanks (OP09-001)"),
        product(30, "Shanks (OP09-001)"),
      ].sort((a, b) => a.idProduct - b.idProduct),
      prints("OP09-001", "OP09-001_p1"),
      options,
    )

    expect(productOf(matches, "OP09-001", "jp")).toBe(31)
    expect(productOf(matches, "OP09-001_p1", "jp")).toBe(32)
    expect(productOf(matches, "OP09-001", "en")).toBe(30)
    expect(productOf(matches, "OP09-001_p1", "en")).toBe(40)
  })

  it("prices a reprint from the expansion of the set reprinting it", () => {
    // EB-05 reprints OP01-001 as _p10; its own cards (EB05-…) live in
    // Expansion 2, like the reprint.
    const matches = matchProducts(
      [
        ...products,
        product(21, "Nami (EB05-001)", 2),
        product(22, "Nami (EB05-002)", 2),
      ],
      [
        ...prints("OP01-001"),
        ...inSet("EB-05", prints("OP01-001_p10", "EB05-001", "EB05-002")),
      ],
      options,
    )

    expect(productOf(matches, "OP01-001")).toBe(11)
    expect(productOf(matches, "OP01-001_p10")).toBe(20)
    expect(productOf(matches, "EB05-001")).toBe(21)
  })

  it("only prices a print in the markets that sell it", () => {
    const matches = matchProducts(
      products,
      prints("OP01-001").filter((ref) => ref.market === "en"),
      options,
    )

    expect(matches.map((match) => match.market)).toEqual(["en"])
  })

  it("skips the expansions of no market (Asia region prints)", () => {
    const matches = matchProducts(
      [product(5, "Zoro (OP01-001)", 9), ...products],
      prints("OP01-001"),
      {
        ...options,
        marketOfExpansion: (id: number) => (id === 9 ? null : "en"),
      },
    )

    expect(productOf(matches, "OP01-001")).toBe(11)
  })

  it("leaves reprints, extra parallels and unknown codes unpriced", () => {
    const matches = matchProducts(
      products,
      prints("OP01-001_r1", "OP01-001_p3", "OP99-001"),
      options,
    )

    expect(matches).toHaveLength(0)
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
