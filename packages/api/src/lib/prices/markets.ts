import type { CardLanguage } from "../cards/constants"

// Cardmarket sells Japanese One Piece cards in their own expansions; English
// And French copies share the English expansion. A print therefore has one price per market.
export const PRICE_MARKETS = ["en", "jp"] as const

export type PriceMarket = (typeof PRICE_MARKETS)[number]

export const marketOf = (language: CardLanguage): PriceMarket =>
  language === "jp" ? "jp" : "en"

type SealedProduct = { name: string; idExpansion: number }

// Japanese sealed products are labelled "(Non-English)" up to OP-13 and
// "(Asia Region Legal)" since OP-14 (OP-13's Japanese expansion has both).
const JAPANESE_LABELS = ["(Non-English)", "(Asia Region Legal)"]

// Expansions whose sealed products carry a Japanese label.
export const japaneseExpansions = (sealed: SealedProduct[]) =>
  new Set(
    sealed
      .filter((product) =>
        JAPANESE_LABELS.some((label) => product.name.includes(label)),
      )
      .map((product) => product.idExpansion),
  )
