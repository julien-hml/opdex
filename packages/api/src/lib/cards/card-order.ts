import { type SQL, asc, sql } from "drizzle-orm"
import { cardPrintLocalizations, cardPrints, cards } from "../../db/schema"
import { cardTrend } from "../prices/card-price"
import { COLORS, type CardSort, RARITY_SORT_ORDER } from "./constants"

// Rank of a column's value in a list (1-based, null when absent).
const positionIn = (values: readonly string[], column: SQL) =>
  sql`array_position(array[${sql.join(
    values.map((value) => sql`${value}`),
    sql`, `,
  )}]::text[], ${column})`

// Collector-number order: the whole "number" sort, the tie-break of the
// Others.
const BY_NUMBER = [asc(cards.code), asc(cardPrints.officialId)]

const LEADING: Record<CardSort, SQL[]> = {
  number: [],
  "price-desc": [sql`${cardTrend} desc nulls last`],
  "price-asc": [sql`${cardTrend} asc nulls last`],
  name: [asc(cardPrintLocalizations.name)],
  // A card's first color, in the filters' color order.
  color: [asc(positionIn(COLORS, sql`${cards.colors}[1]`))],
  rarity: [asc(positionIn(RARITY_SORT_ORDER, sql`${cardPrints.rarity}`))],
}

// ORDER BY of the /cards search for a sort (see CARD_SORTS).
export const cardOrder = (sort: CardSort) => [...LEADING[sort], ...BY_NUMBER]
