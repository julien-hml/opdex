import { and, asc, eq } from "drizzle-orm"
import type { Database } from "../../db"
import { cardPrintLocalizations, cardPrints, cards } from "../../db/schema"
import { CARD_LANGUAGES, type CardLanguage } from "../cards/constants"

export type ScanCandidate = {
  printId: string
  officialId: string
  imageUrl: string
}

const printsIn = (db: Database, number: string, language: CardLanguage) =>
  db
    .select({
      printId: cardPrints.id,
      officialId: cardPrints.officialId,
      imageUrl: cardPrintLocalizations.imageUrl,
    })
    .from(cardPrints)
    .innerJoin(cards, eq(cards.id, cardPrints.cardId))
    .innerJoin(
      cardPrintLocalizations,
      and(
        eq(cardPrintLocalizations.printId, cardPrints.id),
        eq(cardPrintLocalizations.language, language),
      ),
    )
    .where(eq(cards.code, number))
    .orderBy(asc(cardPrints.officialId))

// The prints of a card number released in the language read on the card.
// Unknown language: the first language that released it (en, jp, fr).
export const findPrints = async (
  db: Database,
  { number, language }: { number: string; language: CardLanguage | null },
): Promise<{ language: CardLanguage; prints: ScanCandidate[] } | null> => {
  for (const candidate of language ? [language] : CARD_LANGUAGES) {
    // eslint-disable-next-line no-await-in-loop
    const prints = await printsIn(db, number, candidate)

    if (prints.length > 0) {
      return { language: candidate, prints }
    }
  }

  return null
}
