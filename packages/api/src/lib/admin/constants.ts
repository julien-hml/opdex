export const CATALOG_REFRESH_STATUSES = [
  "running",
  "succeeded",
  "failed",
] as const

// A refresh takes seconds: one still running after this was cut short (the
// Worker stopped) and no longer blocks the next one.
export const CATALOG_REFRESH_TIMEOUT_MS = 5 * 60 * 1000

// What a finished refresh did (stored as JSON: dates are ISO strings). `cards`
// Is null when the card import failed but prices were still synced.
export type CatalogRefreshResult = {
  cards: {
    sets: number
    cards: number
    prints: number
    localizations: number
  } | null
  prices: { prints: number; priced: number; pricedAt: string }
}
