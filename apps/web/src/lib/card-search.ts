import {
  CARD_SORTS,
  CATEGORIES,
  COLORS,
  type Category,
  type Color,
  PRICE_RANGE_KEYS,
  type PriceRange,
  RARITIES,
  type Rarity,
} from "@opdex/api/constants"
import { type CardLanguage, isCardLanguage } from "./cards"
import type { ListSort } from "./sort-cards"

const LIST_SORTS: readonly ListSort[] = [...CARD_SORTS, "copies"]

export type CardListSearch = {
  lang?: CardLanguage
  q?: string
  set?: string
  color?: Color
  category?: Category
  rarity?: Rarity
  // Cardmarket trend range.
  price?: PriceRange
  // The list's order; collector number when absent.
  sort?: ListSort
  // Print id of the card open in the detail dialog.
  card?: string
}

const oneOf = <T extends string>(values: readonly T[], value: unknown) =>
  values.includes(value as T) ? (value as T) : null

const text = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim().slice(0, 100) : null

// Keep only known, valid params (anything else is dropped from the URL).
export const parseCardListSearch = (
  search: Record<string, unknown>,
): CardListSearch => {
  const parsed = {
    lang: isCardLanguage(search.lang) ? search.lang : null,
    q: text(search.q),
    set: text(search.set),
    color: oneOf(COLORS, search.color),
    category: oneOf(CATEGORIES, search.category),
    rarity: oneOf(RARITIES, search.rarity),
    price: oneOf(PRICE_RANGE_KEYS, search.price),
    // The default order stays out of the URL.
    sort: search.sort === "number" ? null : oneOf(LIST_SORTS, search.sort),
    card: text(search.card),
  }

  return Object.fromEntries(
    Object.entries(parsed).filter(([, value]) => value !== null),
  )
}
