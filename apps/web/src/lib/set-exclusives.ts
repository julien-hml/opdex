import type { CardSummary } from "@opdex/api"
import type { CardLanguage } from "./cards"

// Prints released in some of a set's languages only, e.g. OP18-009_p1 in
// French alone.
export type ExclusiveGroup = {
  // The languages that have these prints, in the order they were given.
  languages: CardLanguage[]
  // Each print once, in the first of those languages.
  cards: CardSummary[]
}

// Groups the prints missing from at least one of the given lists (one list
// Per language that released the set, the preferred language first) by the
// Languages that have them: the narrowest exclusives first.
export const setExclusives = (
  lists: { language: CardLanguage; cards: CardSummary[] }[],
): ExclusiveGroup[] => {
  // Each print in the first language that has it, with all those languages.
  const prints = new Map<
    string,
    { card: CardSummary; languages: CardLanguage[] }
  >()

  for (const { language, cards } of lists) {
    for (const card of cards) {
      const print = prints.get(card.printId)

      if (print) {
        print.languages.push(language)
      } else {
        prints.set(card.printId, { card, languages: [language] })
      }
    }
  }

  const groups = new Map<string, ExclusiveGroup>()

  for (const { card, languages } of prints.values()) {
    if (languages.length === lists.length) {
      continue
    }

    const key = languages.join(",")
    const group = groups.get(key) ?? { languages, cards: [] }

    group.cards.push(card)
    groups.set(key, group)
  }

  const rank = (group: ExclusiveGroup) =>
    lists.findIndex((list) => list.language === group.languages[0])

  return [...groups.values()].sort(
    (a, b) => a.languages.length - b.languages.length || rank(a) - rank(b),
  )
}
