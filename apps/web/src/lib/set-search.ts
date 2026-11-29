import { type CardListSearch, parseCardListSearch } from "./card-search"
import type { CardLanguage } from "./cards"
import { type Ownership, parseOwnership } from "./ownership"

// A set page's language tab: one language, every language at once
// (signed-in users: their collection across languages), or the prints only
// Some languages have.
export type SetLanguage = CardLanguage | "all" | "exclusive"

const isSetTab = (value: unknown): value is "all" | "exclusive" =>
  value === "all" || value === "exclusive"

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
    ...(isSetTab(search.lang) ? { lang: search.lang } : {}),
    ...(owned ? { owned } : {}),
  }
}
