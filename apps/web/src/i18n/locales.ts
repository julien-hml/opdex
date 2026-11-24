export const LOCALES = ["en", "fr"] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = "en"

export const LOCALE_COOKIE = "locale"

export const isLocale = (value: unknown): value is Locale =>
  LOCALES.includes(value as Locale)

// "fr-FR,fr;q=0.9,en;q=0.8" -> ["fr", "fr", "en"], ordered by quality.
const parseAcceptLanguage = (header: string) =>
  header
    .split(",")
    .map((part) => {
      const [tag = "", ...params] = part.trim().split(";")
      const quality = params.find((p) => p.trim().startsWith("q="))

      return {
        language: tag.split("-")[0]?.toLowerCase() ?? "",
        quality: quality ? Number(quality.trim().slice(2)) : 1,
      }
    })
    .sort((a, b) => b.quality - a.quality)
    .map(({ language }) => language)

// Explicit choice (cookie) first, then the browser languages, then English.
export const resolveLocale = (
  cookie: string | null,
  acceptLanguage: string | null,
): Locale => {
  if (isLocale(cookie)) {
    return cookie
  }

  const fromHeader = parseAcceptLanguage(acceptLanguage ?? "").find(isLocale)

  return fromHeader ?? DEFAULT_LOCALE
}
