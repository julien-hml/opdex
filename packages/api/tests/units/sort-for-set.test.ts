import { describe, expect, it } from "vitest"
import { sortForSet } from "../../src/lib/sets/sort-for-set"

const ids = (...officialIds: string[]) =>
  officialIds.map((officialId) => ({ officialId }))

describe("sortForSet", () => {
  it("puts the set's own cards before reprints", () => {
    const sorted = sortForSet(
      ids("OP04-119_p1", "OP09-002", "OP09-001"),
      "OP-09",
    )

    expect(sorted.map((c) => c.officialId)).toEqual([
      "OP09-001",
      "OP09-002",
      "OP04-119_p1",
    ])
  })

  it("orders variants numerically (p2 before p10)", () => {
    const sorted = sortForSet(
      ids("OP01-001_p10", "OP01-001_p2", "OP01-001"),
      "OP-01",
    )

    expect(sorted.map((c) => c.officialId)).toEqual([
      "OP01-001",
      "OP01-001_p2",
      "OP01-001_p10",
    ])
  })

  it("handles promos and combined codes", () => {
    expect(
      sortForSet(ids("ST01-001", "P-002", "P-001"), "P").map(
        (c) => c.officialId,
      ),
    ).toEqual(["P-001", "P-002", "ST01-001"])
    expect(
      sortForSet(ids("EB04-001", "OP14-001"), "OP14-EB04")[0]?.officialId,
    ).toBe("OP14-001")
  })
})
