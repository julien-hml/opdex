import { describe, expect, it } from "vitest"
import { allTabLanguages } from "@/hooks/use-set-cards"
import { parseSetSearch } from "@/lib/set-search"

describe("allTabLanguages", () => {
  it("puts the preferred language first, then the others that released the set", () => {
    expect(allTabLanguages("fr", { en: 159, jp: 158, fr: 159 })).toEqual([
      "fr",
      "en",
      "jp",
    ])
    expect(allTabLanguages("fr", { en: 10, jp: 12 })).toEqual(["en", "jp"])
  })
})

describe("parseSetSearch", () => {
  it("accepts the all-languages tab", () => {
    expect(parseSetSearch({ lang: "all" })).toEqual({ lang: "all" })
    expect(parseSetSearch({ lang: "jp" })).toEqual({ lang: "jp" })
    expect(parseSetSearch({ lang: "de" })).toEqual({})
  })
})

describe("parseSetSearch: exclusives", () => {
  it("accepts the exclusive tab", () => {
    expect(parseSetSearch({ lang: "exclusive" })).toEqual({ lang: "exclusive" })
  })
})
