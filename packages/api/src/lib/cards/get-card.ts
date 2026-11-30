import { and, asc, eq, inArray } from "drizzle-orm"
import type { Database } from "../../db"
import {
  cardPriceOverrides,
  cardPrices,
  cardPrintLocalizations,
  cardPrints,
  cards,
  sets,
} from "../../db/schema"
import { marketOf } from "../prices/markets"
import type { CardLanguage } from "./constants"

// The price fields a card shows.
const PRICE_COLUMNS = {
  cardmarketProductId: cardPrices.cardmarketProductId,
  cardmarketPath: cardPrices.cardmarketPath,
  low: cardPrices.low,
  trend: cardPrices.trend,
  avg1: cardPrices.avg1,
  avg7: cardPrices.avg7,
  avg30: cardPrices.avg30,
  pricedAt: cardPrices.pricedAt,
}

// One print with its card stats, every localization (language switcher) and
// The other prints of the same card (parallels, reprints).
export const getCard = async (
  db: Database,
  { printId, language }: { printId: string; language: CardLanguage },
) => {
  const row = (
    await db
      .select({
        print: cardPrints,
        card: cards,
        set: sets,
        price: PRICE_COLUMNS,
        chosen: cardPriceOverrides.cardmarketProductId,
      })
      .from(cardPrints)
      .innerJoin(cards, eq(cards.id, cardPrints.cardId))
      .innerJoin(sets, eq(sets.id, cardPrints.setId))
      // The price of the market selling copies in this language.
      .leftJoin(
        cardPrices,
        and(
          eq(cardPrices.printId, cardPrints.id),
          eq(cardPrices.market, marketOf(language)),
        ),
      )
      // An admin chose the product.
      .leftJoin(
        cardPriceOverrides,
        and(
          eq(cardPriceOverrides.printId, cardPrints.id),
          eq(cardPriceOverrides.market, marketOf(language)),
        ),
      )
      .where(eq(cardPrints.id, printId))
      .limit(1)
  ).at(0)

  if (!row) {
    return null
  }

  const prints = await db
    .select({
      printId: cardPrints.id,
      officialId: cardPrints.officialId,
      variant: cardPrints.variant,
      rarity: cardPrints.rarity,
    })
    .from(cardPrints)
    .where(eq(cardPrints.cardId, row.card.id))
    .orderBy(asc(cardPrints.officialId))

  const localizations = await db
    .select({
      printId: cardPrintLocalizations.printId,
      language: cardPrintLocalizations.language,
      name: cardPrintLocalizations.name,
      effect: cardPrintLocalizations.effect,
      trigger: cardPrintLocalizations.trigger,
      types: cardPrintLocalizations.types,
      imageUrl: cardPrintLocalizations.imageUrl,
      setCode: sets.code,
    })
    .from(cardPrintLocalizations)
    .innerJoin(sets, eq(sets.id, cardPrintLocalizations.setId))
    .where(
      inArray(
        cardPrintLocalizations.printId,
        prints.map((print) => print.printId),
      ),
    )

  const own = localizations.filter((l) => l.printId === printId)

  return {
    printId,
    officialId: row.print.officialId,
    variant: row.print.variant,
    rarity: row.print.rarity,
    code: row.card.code,
    setCode: row.set.code,
    category: row.card.category,
    colors: row.card.colors,
    attributes: row.card.attributes,
    cost: row.card.cost,
    power: row.card.power,
    counter: row.card.counter,
    language,
    price: row.price && {
      ...row.price,
      pricedAt: row.price.pricedAt.toISOString(),
      manual: row.chosen !== null,
    },
    localization: own.find((l) => l.language === language) ?? own.at(0) ?? null,
    languages: own.map((l) => l.language),
    prints: prints.map((print) => ({
      ...print,
      localization:
        localizations.find(
          (l) => l.printId === print.printId && l.language === language,
        ) ?? null,
    })),
  }
}

export type CardDetail = NonNullable<Awaited<ReturnType<typeof getCard>>>
