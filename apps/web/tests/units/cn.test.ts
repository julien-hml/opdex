import { describe, expect, it } from "vitest"
import { cn } from "@/lib/utils"

describe("cn", () => {
  it("joins class names and drops falsy values", () => {
    expect(cn("a", null, false, "c")).toBe("a c")
  })

  it("lets the last tailwind utility win", () => {
    expect(cn("px-2 text-sm", "px-4")).toBe("text-sm px-4")
  })
})
