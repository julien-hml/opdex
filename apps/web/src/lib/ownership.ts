export const OWNERSHIPS = ["owned", "missing"] as const

export type Ownership = (typeof OWNERSHIPS)[number]

export const parseOwnership = (value: unknown): Ownership | null =>
  OWNERSHIPS.includes(value as Ownership) ? (value as Ownership) : null

// Keep the prints the user owns (at least one copy) or misses, in the
// Language of the quantities given.
export const filterOwnership = <T extends { printId: string }>(
  cards: T[],
  ownership: Ownership | null,
  owned: Record<string, number>,
) =>
  ownership
    ? cards.filter(
        (card) => (owned[card.printId] ?? 0) > 0 === (ownership === "owned"),
      )
    : cards
