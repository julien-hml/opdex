import { type CardListSearch, parseCardListSearch } from "./card-search"
import { type Ownership, parseOwnership } from "./ownership"

// The /cards search params minus the set (it is the page), plus the owned /
// Missing filter of signed-in users.
export type SetSearch = Omit<CardListSearch, "set"> & { owned?: Ownership }

export const parseSetSearch = (search: Record<string, unknown>): SetSearch => {
  const { set: _set, ...parsed } = parseCardListSearch(search)
  const owned = parseOwnership(search.owned)

  return owned ? { ...parsed, owned } : parsed
}
