import { COLORS, type CardSort, RARITY_SORT_ORDER } from "@opdex/api/constants"

// A list's sort: the /cards ones, plus the copies owned in the collection.
export type ListSort = CardSort | "copies"

type SortableCard = {
  name: string
  rarity: string
  colors: string[]
  // Cardmarket trend, euro cents (null: unpriced).
  price?: number | null
  // Copies owned (collection views).
  quantity?: number
}

// Unranked values (unknown rarity, no color) come last.
const rank = (values: readonly string[], value: string | undefined) => {
  const index = values.indexOf(value ?? "")

  return index === -1 ? values.length : index
}

// Unpriced cards come last in both directions.
const byPrice = (direction: 1 | -1) => (a: SortableCard, b: SortableCard) => {
  const left = a.price ?? null
  const right = b.price ?? null

  if (left === null || right === null) {
    return Number(left === null) - Number(right === null)
  }

  return (left - right) * direction
}

const COMPARE: Record<
  Exclude<ListSort, "number">,
  (a: SortableCard, b: SortableCard) => number
> = {
  "price-desc": byPrice(-1),
  "price-asc": byPrice(1),
  name: (a, b) => a.name.localeCompare(b.name),
  color: (a, b) => rank(COLORS, a.colors[0]) - rank(COLORS, b.colors[0]),
  rarity: (a, b) =>
    rank(RARITY_SORT_ORDER, a.rarity) - rank(RARITY_SORT_ORDER, b.rarity),
  copies: (a, b) => (b.quantity ?? 0) - (a.quantity ?? 0),
}

// A list already in collector-number order, sorted (stable: ties keep that
// Order). "number", or no sort, keeps the list as it is.
export const sortCards = <T extends SortableCard>(
  cards: T[],
  sort: ListSort | undefined,
) => (!sort || sort === "number" ? cards : [...cards].sort(COMPARE[sort]))
