import type { CardSummary } from "@opdex/api"
import { useSuspenseQueries } from "@tanstack/react-query"
import { CARD_LANGUAGES, type CardLanguage } from "@/lib/cards"
import { setQuery } from "@/lib/queries/sets"

// Languages of the "all" tab, the preferred one first: a print shows in it
// When released in it, else in the next language that released it.
export const allTabLanguages = (
  preferred: CardLanguage,
  counts: Partial<Record<CardLanguage, number>>,
) =>
  [preferred, ...CARD_LANGUAGES.filter((lang) => lang !== preferred)].filter(
    (lang) => (counts[lang] ?? 0) > 0,
  )

const unionOfPrints = (lists: CardSummary[][]) => {
  const seen = new Set<string>()

  return lists.flat().filter((card) => {
    if (seen.has(card.printId)) {
      return false
    }

    seen.add(card.printId)

    return true
  })
}

// The set's prints in each of the given languages (none: empty).
export const useSetCardLists = (code: string, languages: CardLanguage[]) => {
  const sets = useSuspenseQueries({
    queries: languages.map((lang) => setQuery(code, lang)),
  })

  return languages.map((language, index) => ({
    language,
    cards: sets[index]?.data.cards ?? [],
  }))
}

// Each print of the set once, over the given lists.
export const unionOfLists = (lists: { cards: CardSummary[] }[]) =>
  unionOfPrints(lists.map((list) => list.cards))
