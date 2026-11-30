import { describe, expect, it } from "vitest"
import { cardmarketUrl } from "@/lib/cardmarket-url"

describe("cardmarketUrl", () => {
  it("opens the priced product with offers in the card's language", () => {
    expect(
      cardmarketUrl({
        code: "OP18-009",
        language: "jp",
        path: "Products/Singles/The-Dominance-of-God-Asia-Region-Legal/Super-Spot-Billed-Duck-Troops-OP18-009",
        locale: "fr",
      }),
    ).toBe(
      "https://www.cardmarket.com/fr/OnePiece/Products/Singles/The-Dominance-of-God-Asia-Region-Legal/Super-Spot-Billed-Duck-Troops-OP18-009?language=7",
    )
    expect(
      cardmarketUrl({
        code: "OP01-001",
        language: "jp",
        path: "Products/Singles/Romance-Dawn-Japanese/Roronoa-Zoro-OP01-001-V1",
        locale: "en",
      }),
    ).toBe(
      "https://www.cardmarket.com/en/OnePiece/Products/Singles/Romance-Dawn-Japanese/Roronoa-Zoro-OP01-001-V1?language=7",
    )
  })

  it("searches the card code when no product is priced", () => {
    expect(
      cardmarketUrl({
        code: "OP01-016",
        language: "en",
        path: null,
        locale: "en",
      }),
    ).toBe(
      "https://www.cardmarket.com/en/OnePiece/Products/Search?searchString=OP01-016",
    )
  })
})
