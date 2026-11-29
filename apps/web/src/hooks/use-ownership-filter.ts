import { useQuery } from "@tanstack/react-query"
import type { CardLanguage } from "@/lib/cards"
import { type Ownership, filterOwnership } from "@/lib/ownership"
import { quantitiesQuery } from "@/lib/queries/collection"
import { useMe } from "./use-me"

// The owned / missing filter of a card list (signed-in users): the cards
// Kept, and the owned / missing counts for the pills. It waits for the owned
// Copies (`counts` is null until then): no flash of every card as missing.
export const useOwnershipFilter = <T extends { printId: string }>(
  cards: T[],
  lang: CardLanguage,
  ownership?: Ownership,
) => {
  const me = useMe()
  const { data: owned } = useQuery({
    ...quantitiesQuery(lang),
    enabled: Boolean(me),
  })

  if (!me || !owned) {
    return { cards, counts: null }
  }

  const ownedCount = cards.filter((card) => owned[card.printId]).length

  return {
    cards: filterOwnership(cards, ownership ?? null, owned),
    counts: { owned: ownedCount, missing: cards.length - ownedCount },
  }
}
