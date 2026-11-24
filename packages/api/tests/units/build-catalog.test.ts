import { describe, expect, it } from "vitest"
import { buildCatalog } from "../../src/lib/import/build-catalog"
import { rawCard, rawPack } from "../helpers/raw-cards"

const japanesePack = rawPack("jp", {
  packId: "550101",
  label: null,
  title: null,
  cards: [
    rawCard({ name: "ロロノア・ゾロ", rarity: "Leader" }),
    rawCard({ id: "OP01-001_p1", name: "ロロノア・ゾロ" }),
  ],
})

describe("buildCatalog", () => {
  it("merges the languages of a pack into a single set", () => {
    const catalog = buildCatalog([japanesePack, rawPack("en")])

    expect(catalog.sets).toEqual([
      {
        key: "101",
        code: "OP-01",
        kind: "booster",
        releases: [
          { language: "en", packId: "569101", name: "ROMANCE DAWN" },
          { language: "jp", packId: "550101", name: null },
        ],
      },
    ])
  })

  it("keeps one card per code and one print per official id", () => {
    const catalog = buildCatalog([japanesePack, rawPack("en")])

    expect(catalog.cards.map((card) => card.code)).toEqual(["OP01-001"])
    expect(catalog.prints.map((print) => print.officialId)).toEqual([
      "OP01-001",
      "OP01-001_p1",
    ])
    expect(catalog.prints[1]).toMatchObject({
      cardCode: "OP01-001",
      variant: "p1",
    })
  })

  it("stores the text of each language separately", () => {
    const catalog = buildCatalog([japanesePack, rawPack("en")])
    const names = catalog.localizations
      .filter((l) => l.officialId === "OP01-001")
      .map((l) => [l.language, l.name])

    expect(names).toEqual([
      ["en", "Roronoa Zoro"],
      ["jp", "ロロノア・ゾロ"],
    ])
  })

  it("records the set each language released a print in", () => {
    const catalog = buildCatalog([
      rawPack("en", { packId: "569114", label: "OP14-EB04" }),
      rawPack("jp", { packId: "550204", label: null }),
    ])

    expect(
      catalog.localizations.map(({ language, setKey }) => [language, setKey]),
    ).toEqual([
      ["en", "114"],
      ["jp", "204"],
    ])
  })

  it("decodes HTML entities in names, effects and titles", () => {
    const catalog = buildCatalog([
      rawPack("fr", {
        packId: "622112",
        title: "L&amp;apos;HÉRITAGE DU MAÎTRE",
        cards: [rawCard({ name: "Ace &amp; Newgate" })],
      }),
    ])

    expect(catalog.sets[0]?.releases[0]?.name).toBe("L'HÉRITAGE DU MAÎTRE")
    expect(catalog.localizations[0]?.name).toBe("Ace & Newgate")
  })
})
