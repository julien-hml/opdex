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
