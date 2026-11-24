import { describe, expect, it } from "vitest"
import { resolveLocale } from "@/i18n/locales"
import en from "@/i18n/locales/en.json"
import fr from "@/i18n/locales/fr.json"

const keysOf = (value: unknown, prefix = ""): string[] =>
  typeof value === "object" && value !== null
    ? Object.entries(value).flatMap(([key, child]) =>
        keysOf(child, prefix ? `${prefix}.${key}` : key),
      )
    : [prefix]

const valuesOf = (value: unknown): unknown[] =>
  typeof value === "object" && value !== null
    ? Object.values(value).flatMap(valuesOf)
    : [value]

describe("translations", () => {
  it("fr has exactly the same keys as en", () => {
    expect(keysOf(fr).sort()).toEqual(keysOf(en).sort())
  })

  it("has no empty translation", () => {
    const values = [en, fr].flatMap((locale) => valuesOf(locale))

    expect(values.every((v) => typeof v === "string" && v.length > 0)).toBe(
      true,
    )
  })
})

describe("resolveLocale", () => {
  it("prefers the cookie", () => {
    expect(resolveLocale("fr", "en-US,en;q=0.9")).toBe("fr")
  })

  it("ignores an unsupported cookie value", () => {
    expect(resolveLocale("de", "fr-FR")).toBe("fr")
  })

  it("picks the best supported language from Accept-Language", () => {
    expect(resolveLocale(null, "de-DE,fr;q=0.8,en;q=0.5")).toBe("fr")
  })

  it("orders Accept-Language by quality", () => {
    expect(resolveLocale(null, "en;q=0.3,fr;q=0.9")).toBe("fr")
  })

  it("falls back to English", () => {
    expect(resolveLocale(null, null)).toBe("en")
    expect(resolveLocale(null, "ja-JP")).toBe("en")
  })
})
