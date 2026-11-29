import { type CardListSearch, parseCardListSearch } from "./card-search"
import type { CardLanguage } from "./cards"
import { type Ownership, parseOwnership } from "./ownership"

// A set page's language tab: one language, or every language at once
// (signed-in users: their collection across languages).
export type SetLanguage = CardLanguage | "all"

// The /cards search params minus the set (it is the page), plus the owned /
// Missing filter of signed-in users and the "all languages" tab.
export type SetSearch = Omit<CardListSearch, "set" | "lang"> & {
  lang?: SetLanguage
  owned?: Ownership
}

export const parseSetSearch = (search: Record<string, unknown>): SetSearch => {
  const { set: _set, ...parsed } = parseCardListSearch(search)
  const owned = parseOwnership(search.owned)

  return {
    ...parsed,
    ...(search.lang === "all" ? { lang: "all" as const } : {}),
    ...(owned ? { owned } : {}),
  }
}
