import { type SQL, and, count, eq, ilike, or, sql } from "drizzle-orm"
import type { Database } from "../../db"
import {
  cardPrintLocalizations,
  cardPrints,
  cards,
  sets,
} from "../../db/schema"
import { trendIn } from "../prices/card-price"
import { cardSummaryColumns } from "../sets/list-set-cards"
import { cardOrder } from "./card-order"
import type { CardLanguage, CardSort, PriceRange } from "./constants"

export type CardSearch = {
  language: CardLanguage
  q?: string
  set?: string
  color?: string
  category?: string
  rarity?: string
  price?: PriceRange
  sort?: CardSort
  page: number
  pageSize: number
}

// `%` and `_` typed by users are literals, not wildcards.
const escapeLike = (value: string) => value.replace(/[\\%_]/gu, "\\$&")

const buildFilters = (search: CardSearch) => {
  const filters: (SQL | undefined)[] = [
    eq(cardPrintLocalizations.language, search.language),
  ]

  if (search.q) {
    const pattern = `%${escapeLike(search.q)}%`

    filters.push(
      or(
        ilike(cardPrintLocalizations.name, pattern),
        ilike(cardPrints.officialId, pattern),
      ),
    )
  }

  if (search.set) {
    filters.push(eq(sets.code, search.set))
  }

  if (search.color) {
    filters.push(sql`${search.color} = any(${cards.colors})`)
  }

  if (search.category) {
    filters.push(eq(cards.category, search.category))
  }

  if (search.rarity) {
    filters.push(eq(cardPrints.rarity, search.rarity))
  }

  if (search.price) {
    filters.push(trendIn(search.price))
  }

  return and(...filters)
}

const fromLocalizations = (db: Database) =>
  db
    .select(cardSummaryColumns)
    .from(cardPrintLocalizations)
    .innerJoin(cardPrints, eq(cardPrints.id, cardPrintLocalizations.printId))
    .innerJoin(cards, eq(cards.id, cardPrints.cardId))
    .innerJoin(sets, eq(sets.id, cardPrintLocalizations.setId))

// Card list for one language with search + filters, paginated.
export const searchCards = async (db: Database, search: CardSearch) => {
  const where = buildFilters(search)
  const [items, [{ total }]] = await Promise.all([
    fromLocalizations(db)
      .where(where)
      .orderBy(...cardOrder(search.sort ?? "number"))
      .limit(search.pageSize)
      .offset((search.page - 1) * search.pageSize),
    db
      .select({ total: count() })
      .from(cardPrintLocalizations)
      .innerJoin(cardPrints, eq(cardPrints.id, cardPrintLocalizations.printId))
      .innerJoin(cards, eq(cards.id, cardPrints.cardId))
      .innerJoin(sets, eq(sets.id, cardPrintLocalizations.setId))
      .where(where),
  ])

  return {
    items,
    total,
    nextPage: search.page * search.pageSize < total ? search.page + 1 : null,
  }
}
