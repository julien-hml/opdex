import { describe, expect, it } from "vitest"
import { parseCardListSearch } from "@/lib/card-search"
import { cardImageSrc, pickSetName } from "@/lib/cards"
import { isFoil, tiltFromPointer } from "@/lib/tilt"

describe("tiltFromPointer", () => {
  it("is flat with the glare centered in the middle", () => {
    expect(tiltFromPointer(0.5, 0.5)).toEqual({
      "--rx": "0.00deg",
      "--ry": "0.00deg",
      "--mx": "50.0%",
      "--my": "50.0%",
      "--o": "1",
    })
  })

  it("tilts towards the pointer, up to 10 degrees", () => {
    expect(tiltFromPointer(0.8, 0.2)).toMatchObject({
      "--rx": "6.00deg",
      "--ry": "6.00deg",
      "--mx": "80.0%",
    })
    expect(tiltFromPointer(-1, 2)).toMatchObject({
      "--rx": "-10.00deg",
      "--ry": "-10.00deg",
    })
  })
})

describe("isFoil", () => {
  it("shines on parallels and high rarities only", () => {
    expect(isFoil({ rarity: "Common", variant: "p1" })).toBe(true)
    expect(isFoil({ rarity: "SecretRare", variant: "" })).toBe(true)
    expect(isFoil({ rarity: "Common", variant: "" })).toBe(false)
    expect(isFoil({ rarity: "Leader", variant: "r1" })).toBe(false)
  })
})

describe("cardImageSrc", () => {
  it("routes official images through the Worker proxy", () => {
    expect(
      cardImageSrc({
        language: "fr",
        imageUrl:
          "https://fr.onepiece-cardgame.com/images/cardlist/card/OP09-001_p1.webp?250101",
      }),
    ).toBe("/api/images/fr/OP09-001_p1.webp")
  })
})

describe("pickSetName", () => {
  it("prefers the UI language, then English, then any name", () => {
    const names = { en: "ROYAL BLOOD", fr: "SANG ROYAL", jp: null }

    expect(pickSetName(names, "fr")).toBe("SANG ROYAL")
    expect(pickSetName({ en: "ROMANCE DAWN", jp: null }, "fr")).toBe(
      "ROMANCE DAWN",
    )
    expect(pickSetName({ jp: null }, "en")).toBeNull()
  })
})

describe("parseCardListSearch", () => {
  it("keeps valid params and drops the rest", () => {
    expect(
      parseCardListSearch({
        lang: "jp",
        q: "  luffy ",
        color: "Red",
        rarity: "Mythic",
        category: 42,
        unknown: "x",
      }),
    ).toEqual({ lang: "jp", q: "luffy", color: "Red" })
  })
})
