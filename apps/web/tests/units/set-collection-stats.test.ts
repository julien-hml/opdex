import { describe, expect, it } from "vitest"
import { setCollectionStats } from "@/lib/set-collection-stats"

describe("setCollectionStats", () => {
  it("counts owned, missing, copies, spare copies and wanted prints", () => {
    const cards = ["a", "b", "c", "d"].map((printId) => ({ printId }))

    expect(
      setCollectionStats(cards, { a: 1, b: 3, x: 5 }, new Set(["c", "x"])),
    ).toEqual({
      total: 4,
      owned: 2,
      missing: 2,
      copies: 4,
      duplicates: 2,
      wanted: 1,
      percent: 50,
    })
  })

  it("is 0 % for an empty set", () => {
    expect(setCollectionStats([], {}, new Set()).percent).toBe(0)
  })
})
