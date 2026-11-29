import { type Ownership, filterOwnership } from "./ownership"

// The owned / missing filter of a card list (signed-in users): the cards
// Kept, and the owned / missing counts for the pills. It waits for the owned
// Copies (`counts` is null until then): no flash of every card as missing.
export const ownershipFilter = <T extends { printId: string }>(
  cards: T[],
  owned: Record<string, number> | null,
  ownership?: Ownership,
) => {
  if (!owned) {
    return { cards, counts: null }
  }

  const ownedCount = cards.filter((card) => owned[card.printId]).length

  return {
    cards: filterOwnership(cards, ownership ?? null, owned),
    counts: { owned: ownedCount, missing: cards.length - ownedCount },
  }
}
