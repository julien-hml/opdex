import { CARD_LANGUAGES, type CardLanguage } from "@opdex/api/constants"
import type { Locale } from "@/i18n/locales"

export { CARD_LANGUAGES, type CardLanguage }

export const isCardLanguage = (value: unknown): value is CardLanguage =>
  CARD_LANGUAGES.includes(value as CardLanguage)

// Preferred card language, picked in the header language menu. "auto" (or no
// cookie) follows the interface language.
export const CARD_LANGUAGE_COOKIE = "card-language"

export const parseCardLanguage = (value: string | null): CardLanguage | null =>
  isCardLanguage(value) ? value : null

// The card language tab shown when the URL has none.
export const defaultCardLanguage = ({
  locale,
  cardLanguage,
}: {
  locale: Locale
  cardLanguage: CardLanguage | null
}): CardLanguage => cardLanguage ?? locale

export const CARD_LANGUAGE_CODES: Record<CardLanguage, string> = {
  en: "EN",
  jp: "JP",
  fr: "FR",
}

// Set names exist per release language: prefer the UI language, then English,
// Then whatever the set was released with.
export const pickSetName = (
  names: Partial<Record<CardLanguage, string | null>>,
  locale: Locale,
) => names[locale] ?? names.en ?? Object.values(names).find(Boolean) ?? null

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

// Official images cannot be hot-linked (CORP same-site): go through the
// Worker proxy. "https://fr.onepiece-cardgame.com/…/card/OP09-001.png?v"
// -> "/api/images/fr/OP09-001.png"
export const cardImageSrc = (card: {
  imageUrl: string
  language: CardLanguage
}) => {
  const file = new URL(card.imageUrl).pathname.split("/").pop() ?? ""

  return `/api/images/${card.language}/${file}`
}
