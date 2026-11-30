import { describe, expect, it } from "vitest"
import { cardmarketUrl } from "@/lib/cardmarket-url"

describe("cardmarketUrl", () => {
  it("opens the priced product with offers in the card's language", () => {
    expect(
      cardmarketUrl({
        code: "OP01-016",
        language: "fr",
        productId: 742_001,
        locale: "fr",
      }),
    ).toBe(
      "https://www.cardmarket.com/fr/OnePiece/Products?idProduct=742001&language=2",
    )
    expect(
      cardmarketUrl({
        code: "OP01-016",
        language: "jp",
        productId: 1,
        locale: "en",
      }),
    ).toBe(
      "https://www.cardmarket.com/en/OnePiece/Products?idProduct=1&language=7",
    )
  })

  it("searches the card code when no product is priced", () => {
    expect(
      cardmarketUrl({
        code: "OP01-016",
        language: "en",
        productId: null,
        locale: "en",
      }),
    ).toBe(
      "https://www.cardmarket.com/en/OnePiece/Products/Search?searchString=OP01-016",
    )
  })
})
