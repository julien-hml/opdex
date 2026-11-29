export const CARD_LANGUAGES = ["en", "jp", "fr"] as const

export type CardLanguage = (typeof CARD_LANGUAGES)[number]

export const SET_KINDS = [
  "booster",
  "extra",
  "premium",
  "starter",
  "promo",
  "other",
] as const

export type SetKind = (typeof SET_KINDS)[number]

export const RARITIES = [
  "Leader",
  "Common",
  "Uncommon",
  "Rare",
  "SuperRare",
  "SecretRare",
  "TreasureRare",
  "Special",
  "Promo",
] as const

export const CATEGORIES = ["Leader", "Character", "Event", "Stage"] as const

export const COLORS = [
  "Red",
  "Green",
  "Blue",
  "Purple",
  "Black",
  "Yellow",
] as const

export type Rarity = (typeof RARITIES)[number]

export type Category = (typeof CATEGORIES)[number]

export type Color = (typeof COLORS)[number]

// Price filter of the card lists: Cardmarket trend, in euro cents, from (and
// Including) `min` to (excluding) `max`.
export const PRICE_RANGES = {
  "under-1": { min: 0, max: 100 },
  "1-5": { min: 100, max: 500 },
  "5-20": { min: 500, max: 2000 },
  "20-100": { min: 2000, max: 10_000 },
  "100-plus": { min: 10_000, max: null },
} as const satisfies Record<string, { min: number; max: number | null }>

export type PriceRange = keyof typeof PRICE_RANGES

export const PRICE_RANGE_KEYS = Object.keys(PRICE_RANGES) as PriceRange[]
