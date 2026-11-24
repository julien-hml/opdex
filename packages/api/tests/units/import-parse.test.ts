import { describe, expect, it } from "vitest"
import {
  decodeEntities,
  parseOfficialId,
  setCodeFromPack,
  setKeyFromPackId,
  setKindFromCode,
} from "../../src/lib/import/parse"

describe("parseOfficialId", () => {
  it("splits the card code and the variant", () => {
    expect(parseOfficialId("OP01-001_p1")).toEqual({
      code: "OP01-001",
      variant: "p1",
    })
    expect(parseOfficialId("ST10-004")).toEqual({
      code: "ST10-004",
      variant: "",
    })
  })
})

describe("setKeyFromPackId", () => {
  it("drops the language prefix so packs match across languages", () => {
    expect(setKeyFromPackId("569101")).toBe("101")
    expect(setKeyFromPackId("550101")).toBe("101")
    expect(setKeyFromPackId("622101")).toBe("101")
  })
})

describe("setCodeFromPack", () => {
  it("uses the pack label", () => {
    expect(setCodeFromPack("101", "OP-01", [])).toBe("OP-01")
  })

  it("derives the code from the card ids when there is no label", () => {
    expect(
      setCodeFromPack("110", null, ["OP10-001", "OP10-002", "ST01-001"]),
    ).toBe("OP-10")
  })

  it("has fixed codes for promos and other products", () => {
    expect(setCodeFromPack("901", null, ["P-001"])).toBe("P")
    expect(setCodeFromPack("801", null, ["P-001"])).toBe("OTHER")
  })
})

describe("setKindFromCode", () => {
  it.each([
    ["OP-01", "booster"],
    ["OP14-EB04", "booster"],
    ["EB-02", "extra"],
    ["PRB-01", "premium"],
    ["ST-10", "starter"],
    ["P", "promo"],
    ["OTHER", "other"],
  ])("%s is a %s", (code, kind) => {
    expect(setKindFromCode(code)).toBe(kind)
  })
})

describe("decodeEntities", () => {
  it("decodes double-encoded entities from the official sites", () => {
    expect(decodeEntities("L&amp;apos;HÉRITAGE DU MAÎTRE")).toBe(
      "L'HÉRITAGE DU MAÎTRE",
    )
    expect(decodeEntities("Ace &amp; Newgate&nbsp;!")).toBe("Ace & Newgate !")
  })
})
