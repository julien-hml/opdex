import type { CardSummary } from "@opdex/api"
import { useSuspenseQuery } from "@tanstack/react-query"
import type { CardLanguage } from "@/lib/cards"
import { filterCards } from "@/lib/filter-cards"
import { ownershipFilter } from "@/lib/ownership-filter"
import { setQuery, setsQuery } from "@/lib/queries/sets"
import { setExclusives } from "@/lib/set-exclusives"
import type { SetLanguage, SetSearch } from "@/lib/set-search"
import { sortCards } from "@/lib/sort-cards"
import { useCardLanguage } from "./use-card-language"
import { useCollectionIn } from "./use-collection-in"
import { useMe } from "./use-me"
import { allTabLanguages, unionOfLists, useSetCardLists } from "./use-set-cards"
import { useSetValue } from "./use-set-value"

// The set's names and kind come from one language: the tab, or the
// Preferred one on the "all" and "exclusive" tabs.
const languageOf = (tab: SetLanguage | undefined, preferred: CardLanguage) =>
  tab && tab !== "all" && tab !== "exclusive" ? tab : preferred

// The tab shown: "all" needs a signed-in user, "exclusive" a set released in
// Several languages. Otherwise the language one.
const tabOf = (
  asked: SetLanguage | undefined,
  { signedIn, released }: { signedIn: boolean; released: CardLanguage[] },
  lang: CardLanguage,
): SetLanguage => {
  if (asked === "all" && signedIn) {
    return "all"
  }

  if (asked === "exclusive" && released.length > 1) {
    return "exclusive"
  }

  return lang
}

// On the "all" and "exclusive" tabs, a card opens in the language its tile
// Shows.
const openLanguageOf = (
  cards: CardSummary[],
  printId: string | undefined,
  fallback: CardLanguage,
) => cards.find((card) => card.printId === printId)?.language ?? fallback

// Everything a set page shows, for one language tab, "all" (signed-in users:
// Every print once, the collection summed over languages) or "exclusive"
// (the prints only some languages have, grouped by those languages).
export const useSetPage = (code: string, search: SetSearch) => {
  const me = useMe()
  const { defaultLanguage } = useCardLanguage()
  const lang = languageOf(search.lang, defaultLanguage)
  const { data: set } = useSuspenseQuery(setQuery(code, lang))
  const { data: sets } = useSuspenseQuery(setsQuery)
  const counts = sets.find((s) => s.code === code)?.cardCounts ?? {}
  const released = allTabLanguages(lang, counts)
  const tab = tabOf(search.lang, { signedIn: me !== null, released }, lang)
  const all = tab === "all"
  const exclusive = tab === "exclusive"
  const lists = useSetCardLists(code, all || exclusive ? released : [])
  const exclusives = setExclusives(lists).map((group) => ({
    ...group,
    cards: sortCards(filterCards(group.cards, search), search.sort),
  }))
  const setCards = all ? unionOfLists(lists) : set.cards
  const collection = useCollectionIn(all ? "all" : lang)
  const { cards, counts: ownership } = ownershipFilter(
    sortCards(filterCards(setCards, search), search.sort),
    collection.owned,
    search.owned,
  )
  // The tiles shown, in order: the detail dialog steps through them.
  const shown = exclusive ? exclusives.flatMap((group) => group.cards) : cards
  // The copies valued: every language on "all", the tab's one otherwise.
  const valued = all ? released : [lang]

  return {
    set,
    lang,
    all,
    exclusive,
    exclusives,
    // Several languages released the set: the "exclusive" tab is offered.
    multilingual: released.length > 1,
    tab,
    counts,
    setCards,
    cards,
    shown,
    ownership,
    collection,
    openLanguage: openLanguageOf(shown, search.card, lang),
    value: useSetValue(code, me ? valued : []),
  }
}
