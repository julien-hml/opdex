import { describe, expect, it } from "vitest"
import { japaneseExpansions, marketOf } from "../../src/lib/prices/markets"

describe("price markets", () => {
  it("prices French copies on the English market", () => {
    expect(marketOf("en")).toBe("en")
    expect(marketOf("fr")).toBe("en")
    expect(marketOf("jp")).toBe("jp")
  })

  it("finds Japanese expansions from their sealed products", () => {
    const japanese = japaneseExpansions([
      {
        name: "Emperors in the New World Booster Box (Non-English)",
        idExpansion: 5887,
      },
      { name: "Emperors in the New World Booster Box", idExpansion: 5755 },
    ])

    expect([...japanese]).toEqual([5887])
  })

  it("takes the Asia Region Legal expansions (OP-14 on) for Japanese", () => {
    const japanese = japaneseExpansions([
      {
        name: "The Azure Sea's Seven Booster Box (Asia Region Legal)",
        idExpansion: 6411,
      },
      { name: "The Azure Sea's Seven Booster Box", idExpansion: 6432 },
    ])

    expect([...japanese]).toEqual([6411])
  })
})
