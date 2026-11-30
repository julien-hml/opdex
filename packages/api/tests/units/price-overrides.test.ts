import { describe, expect, it } from "vitest"
import { fixtureCatalog } from "../../scripts/cardmarket-fixture"
import { applyPriceOverrides } from "../../src/lib/prices/apply-price-overrides"
import { cardmarketCandidates } from "../../src/lib/prices/cardmarket-candidates"
import { cardmarketPathOf } from "../../src/lib/prices/cardmarket-path-of"

describe("applyPriceOverrides", () => {
  it("puts the admins' products in place of the automatic ones", () => {
    const matches = applyPriceOverrides(
      [
        { printId: "a", market: "en", idProduct: 1 },
        { printId: "a", market: "jp", idProduct: 2 },
        { printId: "b", market: "jp", idProduct: 3 },
      ],
      [
        {
          printId: "a",
          market: "jp",
          cardmarketProductId: 9,
          cardmarketPath: "Products/Singles/X/Y",
        },
        // A print only an admin's choice prices.
        {
          printId: "c",
          market: "jp",
          cardmarketProductId: 8,
          cardmarketPath: null,
        },
      ],
    )

    expect(matches).toEqual([
      { printId: "a", market: "en", idProduct: 1, path: null },
      { printId: "b", market: "jp", idProduct: 3, path: null },
      {
        printId: "a",
        market: "jp",
        idProduct: 9,
        path: "Products/Singles/X/Y",
      },
      { printId: "c", market: "jp", idProduct: 8, path: null },
    ])
  })
})

describe("cardmarketPathOf", () => {
  it("reads a product page's address after /OnePiece/", () => {
    expect(
      cardmarketPathOf(
        "https://www.cardmarket.com/fr/OnePiece/Products/Singles/Premium-Card-Collection-25th-Edition/Roronoa-Zoro-OP01-001?language=7",
      ),
    ).toBe(
      "Products/Singles/Premium-Card-Collection-25th-Edition/Roronoa-Zoro-OP01-001",
    )
  })

  it("is null for any other link", () => {
    expect(
      cardmarketPathOf(
        "https://www.cardmarket.com/fr/OnePiece/Products/Search?searchString=OP01-001",
      ),
    ).toBeNull()
    expect(
      cardmarketPathOf("https://example.com/fr/OnePiece/Products/Singles/X/Y"),
    ).toBeNull()
  })
})

describe("cardmarketCandidates", () => {
  it("lists every product of a card number, its market, page and prices", async () => {
    const candidates = cardmarketCandidates(await fixtureCatalog(), "OP01-001")

    expect(candidates.map((c) => c.idProduct)).toEqual([
      690368, 690369, 698917, 768234, 768236, 814899, 874429, 894425,
    ])
    expect(candidates[1]).toMatchObject({
      idProduct: 690369,
      idExpansion: 5229,
      market: "en",
      expansion: "Romance Dawn",
      dateAdded: "2022-12-28",
      path: "Products/Singles/Romance-Dawn/Roronoa-Zoro-OP01-001-V2",
      trend: 56321,
    })
    // A promo expansion: no known address, filed with the Japanese ones.
    expect(candidates.find((c) => c.idProduct === 814899)).toMatchObject({
      expansion: null,
      path: null,
    })
  })
})
