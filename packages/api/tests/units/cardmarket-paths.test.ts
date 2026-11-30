import { describe, expect, it } from "vitest"
import { cardmarketPaths } from "../../src/lib/prices/cardmarket-paths"
import { cardmarketSlug } from "../../src/lib/prices/cardmarket-slug"
import { expansionNames } from "../../src/lib/prices/expansion-names"

const sealed = (idExpansion: number, ...names: string[]) =>
  names.map((name) => ({ name, idExpansion }))

describe("cardmarketSlug", () => {
  it("writes names as Cardmarket addresses do", () => {
    expect(cardmarketSlug("Monkey.D.Luffy (OP16-095)")).toBe(
      "MonkeyDLuffy-OP16-095",
    )
    expect(cardmarketSlug("The Azure Sea's Seven (Asia Region Legal)")).toBe(
      "The-Azure-Seas-Seven-Asia-Region-Legal",
    )
    expect(cardmarketSlug("Starter Deck: Egghead")).toBe("Starter-Deck-Egghead")
    expect(cardmarketSlug("Ace & Sabo & Luffy (OP13-007)")).toBe(
      "Ace-Sabo-Luffy-OP13-007",
    )
    expect(cardmarketSlug("Diable Jambe Flambé Shot (OP18-040)")).toBe(
      "Diable-Jambe-Flambe-Shot-OP18-040",
    )
  })
})

describe("expansionNames", () => {
  it("reads set names from boosters and starter decks", () => {
    const names = expansionNames([
      ...sealed(
        6606,
        "The Time of Battle Booster Box (Asia Region Legal)",
        "The Time of Battle Booster (Asia Region Legal)",
      ),
      ...sealed(
        6492,
        "OP17 Booster Box Case",
        "The World's Strongest Warriors Booster Box",
        "The World's Strongest Warriors Booster",
      ),
      ...sealed(
        6444,
        "Starter Deck: Egghead",
        "Starter Deck: Egghead Deck Pack",
        'Starter Deck: ""Egghead"" Bonus Pack Booster',
      ),
    ])

    expect(Object.fromEntries(names)).toEqual({
      6606: "The Time of Battle (Asia Region Legal)",
      6492: "The World's Strongest Warriors",
      6444: "Starter Deck: Egghead",
    })
  })

  it("leaves out the names it cannot be sure of", () => {
    const names = expansionNames([
      ...sealed(5229, "Romance Dawn Booster", "Romance Dawn Booster Box"),
      // Japanese: the address keeps an older name.
      ...sealed(5484, "Romance Dawn Booster (Non-English)"),
      // Promos: no shared set name.
      ...sealed(
        5262,
        "DON!! Card Pack Vol.1",
        "Online Regional Participation Pack Vol.1",
        "Judge Pack Vol.1",
      ),
      // Reuses an older expansion's name.
      ...sealed(5624, "Romance Dawn Booster Box (Pre-Errata)"),
    ])

    expect(Object.fromEntries(names)).toEqual({ 5229: "Romance Dawn" })
  })
})

describe("cardmarketPaths", () => {
  it("links products of known expansions, versions in creation order", () => {
    const paths = cardmarketPaths(
      [
        { idProduct: 2, name: "Yamato (OP01-121)", idExpansion: 5229 },
        { idProduct: 1, name: "Yamato (OP01-121)", idExpansion: 5229 },
        { idProduct: 3, name: "Nami (OP01-016)", idExpansion: 5229 },
        // Japanese: from the list of Japanese expansions.
        { idProduct: 4, name: "Yamato (OP01-121)", idExpansion: 5484 },
        // Promos: no known address.
        { idProduct: 5, name: "Yamato (OP01-121)", idExpansion: 5262 },
      ],
      [
        ...sealed(5229, "Romance Dawn Booster"),
        ...sealed(5484, "Romance Dawn Booster (Non-English)"),
        ...sealed(5262, "DON!! Card Pack Vol.1", "Judge Pack Vol.1"),
      ],
    )

    expect(Object.fromEntries(paths)).toEqual({
      1: "Products/Singles/Romance-Dawn/Yamato-OP01-121-V1",
      2: "Products/Singles/Romance-Dawn/Yamato-OP01-121-V2",
      3: "Products/Singles/Romance-Dawn/Nami-OP01-016",
      4: "Products/Singles/Romance-Dawn-Japanese/Yamato-OP01-121",
    })
  })
})
