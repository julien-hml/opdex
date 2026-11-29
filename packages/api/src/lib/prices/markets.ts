import type { CardLanguage } from "../cards/constants"

// Cardmarket sells Japanese One Piece cards in their own expansions (sealed
// Products named "… (Non-English)"); English and French copies share the
// English expansion. A print therefore has one price per market.
export const PRICE_MARKETS = ["en", "jp"] as const

export type PriceMarket = (typeof PRICE_MARKETS)[number]

export const marketOf = (language: CardLanguage): PriceMarket =>
  language === "jp" ? "jp" : "en"

type SealedProduct = { name: string; idExpansion: number }

const expansionsLabelled = (sealed: SealedProduct[], label: string) =>
  new Set(
    sealed
      .filter((product) => product.name.includes(label))
      .map((product) => product.idExpansion),
  )

// Expansions whose sealed products are labelled "(Non-English)".
export const japaneseExpansions = (sealed: SealedProduct[]) =>
  expansionsLabelled(sealed, "(Non-English)")

// "(Asia Region Legal)" expansions: English-language prints sold for Asia,
// A market of their own that Opdex does not price.
export const asiaExpansions = (sealed: SealedProduct[]) =>
  expansionsLabelled(sealed, "(Asia Region Legal)")
