import { describe, expect, it } from "vitest"
import { filterOwnership, parseOwnership } from "@/lib/ownership"
import { parseSetSearch } from "@/lib/set-search"

const cards = ["a", "b", "c"].map((printId) => ({ printId }))

describe("filterOwnership", () => {
  it("keeps the missing prints, the owned ones, or every print", () => {
    const owned = { a: 2, b: 0, x: 1 }

    expect(filterOwnership(cards, "missing", owned)).toEqual([
      { printId: "b" },
      { printId: "c" },
    ])
    expect(filterOwnership(cards, "owned", owned)).toEqual([{ printId: "a" }])
    expect(filterOwnership(cards, null, owned)).toBe(cards)
  })
})

describe("parseOwnership", () => {
  it("accepts owned / missing only", () => {
    expect(parseOwnership("missing")).toBe("missing")
    expect(parseOwnership("all")).toBeNull()
  })
})

describe("parseSetSearch", () => {
  it("keeps the owned filter, drops the set", () => {
    expect(
      parseSetSearch({ owned: "missing", set: "OP-01", color: "Red" }),
    ).toEqual({ owned: "missing", color: "Red" })
    expect(parseSetSearch({ owned: "nope" })).toEqual({})
  })
})
