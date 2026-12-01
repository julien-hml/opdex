import {
  CARD_LANGUAGES,
  type CardLanguage,
  type SetKind,
} from "@opdex/api/constants"

export { CARD_LANGUAGES, type CardLanguage }

export const CARD_LANGUAGE_LABELS: Record<CardLanguage, string> = {
  en: "EN",
  jp: "JP",
  fr: "FR",
}

export const SET_KIND_LABELS: Record<SetKind, string> = {
  booster: "Boosters",
  extra: "Extra boosters",
  premium: "Premium boosters",
  starter: "Starter decks",
  promo: "Promos",
  other: "Other",
}

// Set names exist per release language: prefer the card language, then
// English, then whatever the set was released with.
export const pickSetName = (
  names: Partial<Record<CardLanguage, string | null>>,
  language: CardLanguage,
) => names[language] ?? names.en ?? Object.values(names).find(Boolean) ?? null

export const RARITY_SHORT: Record<string, string> = {
  Leader: "L",
  Common: "C",
  Uncommon: "UC",
  Rare: "R",
  SuperRare: "SR",
  SecretRare: "SEC",
  TreasureRare: "TR",
  Special: "SP",
  Promo: "P",
}

export const isCardLanguage = (value: unknown): value is CardLanguage =>
  CARD_LANGUAGES.includes(value as CardLanguage)
