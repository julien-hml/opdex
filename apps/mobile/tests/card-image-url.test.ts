import { describe, expect, it } from "vitest"
import { cardImageUrl } from "@/lib/card-image-url"

describe("cardImageUrl", () => {
  it("goes through the API image proxy of the language", () => {
    expect(
      cardImageUrl("https://opdex.example.com", {
        imageUrl:
          "https://fr.onepiece-cardgame.com/images/cardlist/card/OP09-001_p1.png?250801",
        language: "fr",
      }),
    ).toBe("https://opdex.example.com/api/images/fr/OP09-001_p1.png")
  })
})
