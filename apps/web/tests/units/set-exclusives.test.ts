import type { CardSummary } from "@opdex/api"
import { describe, expect, it } from "vitest"
import type { CardLanguage } from "@/lib/cards"
import { setExclusives } from "@/lib/set-exclusives"

const print = (printId: string, language: CardLanguage) =>
  ({ printId, officialId: printId, language }) as CardSummary

const list = (language: CardLanguage, ids: string[]) => ({
  language,
  cards: ids.map((id) => print(id, language)),
})

describe("setExclusives", () => {
  it("groups the prints some languages lack by the languages that have them", () => {
    const groups = setExclusives([
      list("en", ["001", "049_p1", "012_p1"]),
      list("jp", ["001", "064_p1", "040_p1"]),
      list("fr", ["001", "009_p1", "012_p1", "040_p1"]),
    ])

    expect(
      groups.map((group) => ({
        languages: group.languages,
        ids: group.cards.map((card) => `${card.printId}:${card.language}`),
      })),
    ).toEqual([
      { languages: ["en"], ids: ["049_p1:en"] },
      { languages: ["jp"], ids: ["064_p1:jp"] },
      { languages: ["fr"], ids: ["009_p1:fr"] },
      { languages: ["en", "fr"], ids: ["012_p1:en"] },
      { languages: ["jp", "fr"], ids: ["040_p1:jp"] },
    ])
  })

  it("finds none when every language has the same prints", () => {
    expect(setExclusives([list("en", ["001"]), list("fr", ["001"])])).toEqual(
      [],
    )
  })
})
