import { afterEach, describe, expect, it, vi } from "vitest"
import { readCookie, writeCookie } from "@/lib/cookies"
import { applyTheme, parseTheme } from "@/lib/theme"

const mockPrefersDark = (matches: boolean) => {
  vi.stubGlobal("matchMedia", () => ({ matches }))
  window.matchMedia = globalThis.matchMedia
}

describe("parseTheme", () => {
  it("keeps valid themes and defaults to system", () => {
    expect(parseTheme("dark")).toBe("dark")
    expect(parseTheme("light")).toBe("light")
    expect(parseTheme("sepia")).toBe("system")
    expect(parseTheme(null)).toBe("system")
  })
})

describe("applyTheme", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("adds the dark class for the dark theme", () => {
    mockPrefersDark(false)
    applyTheme("dark")

    expect(document.documentElement.classList.contains("dark")).toBe(true)
    expect(document.documentElement.style.colorScheme).toBe("dark")
  })

  it("follows the OS preference for the system theme", () => {
    mockPrefersDark(true)
    applyTheme("system")
    expect(document.documentElement.classList.contains("dark")).toBe(true)

    mockPrefersDark(false)
    applyTheme("system")
    expect(document.documentElement.classList.contains("dark")).toBe(false)
  })
})

describe("cookies", () => {
  it("writes and reads back a cookie", () => {
    writeCookie("theme", "dark")

    expect(readCookie(document.cookie, "theme")).toBe("dark")
    expect(readCookie("a=1; locale=fr", "locale")).toBe("fr")
    expect(readCookie("a=1", "locale")).toBeNull()
  })
})
