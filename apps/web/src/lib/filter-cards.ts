import type { CardListSearch } from "./card-search"

type FilterableCard = {
  name: string
  officialId: string
  rarity: string
  category: string
  colors: string[]
  setCode?: string
}

export type CardFilterValues = Pick<
  CardListSearch,
  "q" | "set" | "color" | "category" | "rarity"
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
// Rarity.
export const filterCards = <T extends FilterableCard>(
  cards: T[],
  filters: CardFilterValues,
) => {
  const query = filters.q ? normalize(filters.q) : null

  return cards.filter(
    (card) => matchesQuery(card, query) && matchesFacets(card, filters),
  )
}

export const hasActiveFilters = (search: CardFilterValues) =>
  Boolean(
    search.q ?? search.set ?? search.color ?? search.category ?? search.rarity,
  )
