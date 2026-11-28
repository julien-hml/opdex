import type { CardSummary } from "@opdex/api"

// Completion of one set in one language, from the set's cards and the
// User's copies / wanted prints.
export const setCollectionStats = (
  cards: Pick<CardSummary, "printId">[],
  owned: Record<string, number>,
  wanted: Set<string>,
) => {
  const quantities = cards.map((card) => owned[card.printId] ?? 0)
  const ownedCount = quantities.filter((quantity) => quantity > 0).length

  return {
    total: cards.length,
    owned: ownedCount,
    missing: cards.length - ownedCount,
    copies: quantities.reduce((acc, quantity) => acc + quantity, 0),
    // Spare copies: what the user can trade.
    duplicates: quantities.reduce(
      (acc, quantity) => acc + Math.max(0, quantity - 1),
      0,
    ),
    wanted: cards.filter((card) => wanted.has(card.printId)).length,
    percent: cards.length ? Math.round((ownedCount / cards.length) * 100) : 0,
  }
}
