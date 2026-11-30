import type { Locale } from "@/i18n/locales"

// Cardmarket prices are stored in euro cents.
export const formatEuros = (cents: number | null, locale: Locale) =>
  cents === null
    ? "—"
    : new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB", {
        style: "currency",
        currency: "EUR",
      }).format(cents / 100)
