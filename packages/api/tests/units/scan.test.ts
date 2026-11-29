import { describe, expect, it } from "vitest"
import { toBase64 } from "../../src/lib/scan/load-print-images"
import { normalizeCardNumber } from "../../src/lib/scan/read-card"

describe("normalizeCardNumber", () => {
  it("cleans up the number read on a card", () => {
    expect(normalizeCardNumber("op09 - 001")).toBe("OP09-001")
    expect(normalizeCardNumber("P-001")).toBe("P-001")
    expect(normalizeCardNumber("EB04-033")).toBe("EB04-033")
  })

  it("rejects anything else", () => {
    expect(normalizeCardNumber("")).toBeNull()
    expect(normalizeCardNumber("OP09-001 SR")).toBeNull()
    expect(normalizeCardNumber("Roronoa Zoro")).toBeNull()
  })
})

describe("toBase64", () => {
  it("encodes bytes, also past one chunk", () => {
    expect(toBase64(new TextEncoder().encode("photo"))).toBe("cGhvdG8=")
    const big = new Uint8Array(100_000).fill(65)

    expect(atob(toBase64(big))).toHaveLength(100_000)
  })
})
