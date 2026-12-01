import { describe, expect, it } from "vitest"
import { cardmarketUrl } from "@/lib/cardmarket-url"

describe("cardmarketUrl", () => {
  it("opens the priced product, filtered to the card's language", () => {
    expect(
      cardmarketUrl({
        code: "OP09-001",
        language: "jp",
        path: "Products/Singles/Emperors-in-the-New-World/Shanks-OP09-001",
      }),
    ).toBe(
      "https://www.cardmarket.com/en/OnePiece/Products/Singles/Emperors-in-the-New-World/Shanks-OP09-001?language=7",
    )
  })

  it("searches the code when the product is unknown", () => {
    expect(
      cardmarketUrl({ code: "OP09-001", language: "en", path: null }),
    ).toBe(
      "https://www.cardmarket.com/en/OnePiece/Products/Search?searchString=OP09-001",
    )
  })
})
