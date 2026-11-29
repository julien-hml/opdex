import { and, eq } from "drizzle-orm"
import type { Database } from "../../db"
import { cardPrintLocalizations, cardPrints, cards } from "../../db/schema"
import type { CardLanguage } from "../cards/constants"
import { cardTrend } from "../prices/card-price"

export const cardSummaryColumns = {
  printId: cardPrints.id,
  officialId: cardPrints.officialId,
  code: cards.code,
  variant: cardPrints.variant,
  rarity: cardPrints.rarity,
  category: cards.category,
  colors: cards.colors,
  name: cardPrintLocalizations.name,
  imageUrl: cardPrintLocalizations.imageUrl,
  language: cardPrintLocalizations.language,
  // Cardmarket trend in the language's market, euro cents (null: unpriced).
  price: cardTrend,
}

// The prints a set contains in one language (see sortForSet for the order).
export const listSetCards = (
  db: Database,
  { setId, language }: { setId: string; language: CardLanguage },
) =>
  db
    .select(cardSummaryColumns)
    .from(cardPrintLocalizations)
    .innerJoin(cardPrints, eq(cardPrints.id, cardPrintLocalizations.printId))
    .innerJoin(cards, eq(cards.id, cardPrints.cardId))
    .where(
      and(
        eq(cardPrintLocalizations.setId, setId),
        eq(cardPrintLocalizations.language, language),
      ),
    )

export type CardSummary = Awaited<ReturnType<typeof listSetCards>>[number]
