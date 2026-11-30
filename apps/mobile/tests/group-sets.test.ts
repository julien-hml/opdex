import type { SetSummary } from "@opdex/api"
import { describe, expect, it } from "vitest"
import { groupSets } from "@/lib/group-sets"

const set = (
  code: string,
  kind: SetSummary["kind"],
  cardCounts: SetSummary["cardCounts"],
): SetSummary => ({ id: code, code, kind, names: {}, cardCounts })

describe("groupSets", () => {
  it("keeps the sets released in the language, newest first per kind", () => {
    const sections = groupSets(
      [
        set("OP-01", "booster", { en: 121, jp: 121 }),
        set("OP-02", "booster", { en: 121, jp: 121 }),
        set("OP-13", "booster", { jp: 120 }),
        set("ST-01", "starter", { en: 17 }),
      ],
      "en",
    )

    expect(
      sections.map(({ title, data }) => [title, data.map((s) => s.code)]),
    ).toEqual([
      ["Boosters", ["OP-02", "OP-01"]],
      ["Starter decks", ["ST-01"]],
    ])
  })
})
