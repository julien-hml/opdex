import type { Locale } from "@/i18n/locales"

// Cardmarket prices are stored in euro cents.
export const formatEuros = (cents: number | null, locale: Locale) =>
  cents === null
    ? "—"
    : new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB", {
        style: "currency",
        currency: "EUR",
      }).format(cents / 100)

// Cardmarket has no public product URL by id: search the card number instead.
export const cardmarketSearchUrl = (code: string, locale: Locale) =>
  `https://www.cardmarket.com/${locale}/OnePiece/Products/Search?searchString=${encodeURIComponent(code)}`
