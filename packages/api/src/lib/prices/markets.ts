import type { CardLanguage } from "../cards/constants"

// Cardmarket sells Japanese One Piece cards in their own expansions (sealed
// Products named "… (Non-English)"); English and French copies share the
// English expansion. A print therefore has one price per market.
export const PRICE_MARKETS = ["en", "jp"] as const

export type PriceMarket = (typeof PRICE_MARKETS)[number]

export const marketOf = (language: CardLanguage): PriceMarket =>
  language === "jp" ? "jp" : "en"

type SealedProduct = { name: string; idExpansion: number }

// Expansions whose sealed products are labelled "(Non-English)".
export const japaneseExpansions = (sealed: SealedProduct[]) =>
  new Set(
    sealed
      .filter((product) => product.name.includes("(Non-English)"))
      .map((product) => product.idExpansion),
  )
