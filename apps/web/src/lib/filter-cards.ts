import { PRICE_RANGES } from "@opdex/api/constants"
import type { CardListSearch } from "./card-search"

type FilterableCard = {
  name: string
  officialId: string
  rarity: string
  category: string
  colors: string[]
  setCode?: string
  // Cardmarket trend, euro cents (null: unpriced).
  price?: number | null
}

export type CardFilterValues = Pick<
  CardListSearch,
  "q" | "set" | "color" | "category" | "rarity" | "price" | "sort"
>

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()

const matchesQuery = (card: FilterableCard, query: string | null) =>
  !query ||
  normalize(card.name).includes(query) ||
  normalize(card.officialId).includes(query)

// Unpriced cards are in no price range.
const matchesPrice = (
  card: FilterableCard,
  range: CardFilterValues["price"],
) => {
  if (!range) {
    return true
  }

  const { min, max } = PRICE_RANGES[range]
  const price = card.price ?? null

  return price !== null && price >= min && (max === null || price < max)
}

const matchesFacets = (
  card: FilterableCard,
  { set, color, category, rarity }: CardFilterValues,
) =>
  (!set || card.setCode === set) &&
  (!color || card.colors.includes(color)) &&
  (!category || card.category === category) &&
  (!rarity || card.rarity === rarity)

// The /cards filters, applied in the browser to a list already loaded (a
// Set page, the collection views): name or number, set, color, category,
// Rarity, price.
export const filterCards = <T extends FilterableCard>(
  cards: T[],
  filters: CardFilterValues,
) => {
  const query = filters.q ? normalize(filters.q) : null

  return cards.filter(
    (card) =>
      matchesQuery(card, query) &&
      matchesFacets(card, filters) &&
      matchesPrice(card, filters.price),
  )
}

export const hasActiveFilters = (search: CardFilterValues) =>
  Boolean(
    search.q ??
    search.set ??
    search.color ??
    search.category ??
    search.rarity ??
    search.price,
  )
