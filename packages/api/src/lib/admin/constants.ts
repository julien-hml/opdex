export const CATALOG_REFRESH_STATUSES = [
  "running",
  "succeeded",
  "failed",
] as const

// What a refresh does: the card import and the Cardmarket prices, or one of
// Them.
export const CATALOG_REFRESH_SCOPES = ["all", "cards", "prices"] as const

export type CatalogRefreshScope = (typeof CATALOG_REFRESH_SCOPES)[number]

// A refresh takes seconds: one still running after this was cut short (the
// Worker stopped) and no longer blocks the next one.
export const CATALOG_REFRESH_TIMEOUT_MS = 5 * 60 * 1000

// What a finished refresh did (stored as JSON: dates are ISO strings). A part
// Is null when its scope left it out, or when the card import failed but
// Prices were still synced.
export type CatalogRefreshResult = {
  cards: {
    sets: number
    cards: number
    prints: number
    localizations: number
  } | null
  prices: {
    // Price history rows written (changed trends).
    history: number
    prints: number
    priced: number
    pricedAt: string
  } | null
}
