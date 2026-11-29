import type { CardSummary } from "@opdex/api"
import { useSuspenseQuery } from "@tanstack/react-query"
import type { CardLanguage } from "@/lib/cards"
import { filterCards } from "@/lib/filter-cards"
import { ownershipFilter } from "@/lib/ownership-filter"
import { setQuery, setsQuery } from "@/lib/queries/sets"
import type { SetLanguage, SetSearch } from "@/lib/set-search"
import { useCardLanguage } from "./use-card-language"
import { useCollectionIn } from "./use-collection-in"
import { useMe } from "./use-me"
import { allTabLanguages, useAllLanguagesCards } from "./use-set-cards"
import { useSetValue } from "./use-set-value"

// The set's names and kind come from one language: the tab, or the
// Preferred one on the "all" tab.
const languageOf = (tab: SetLanguage | undefined, preferred: CardLanguage) =>
  tab && tab !== "all" ? tab : preferred

// On the "all" tab, a card opens in the language its tile shows.
const openLanguageOf = (
  cards: CardSummary[],
  printId: string | undefined,
  fallback: CardLanguage,
) => cards.find((card) => card.printId === printId)?.language ?? fallback

// Everything a set page shows, for one language tab or "all" (signed-in
// Users: every print once, the collection summed over languages).
export const useSetPage = (code: string, search: SetSearch) => {
  const me = useMe()
  const { defaultLanguage } = useCardLanguage()
  const all = search.lang === "all" && me !== null
  const lang = languageOf(search.lang, defaultLanguage)
  const { data: set } = useSuspenseQuery(setQuery(code, lang))
  const { data: sets } = useSuspenseQuery(setsQuery)
  const counts = sets.find((s) => s.code === code)?.cardCounts ?? {}
  const languages = all ? allTabLanguages(lang, counts) : [lang]
  const allCards = useAllLanguagesCards(code, all ? languages : [])
  const setCards = all ? allCards : set.cards
  const collection = useCollectionIn(all ? "all" : lang)
  const { cards, counts: ownership } = ownershipFilter(
    filterCards(setCards, search),
    collection.owned,
    search.owned,
  )

  return {
    set,
    lang,
    all,
    tab: all ? ("all" as const) : lang,
    counts,
    setCards,
    cards,
    ownership,
    collection,
    openLanguage: openLanguageOf(cards, search.card, lang),
    value: useSetValue(code, me ? languages : []),
  }
}
