import type { CardLanguage } from "../../src/lib/cards/constants"
import type { RawCard, RawPack } from "../../src/lib/import/types"

export const rawCard = (overrides: Partial<RawCard> = {}): RawCard => ({
  id: "OP01-001",
  // eslint-disable-next-line camelcase
  pack_id: "569101",
  name: "Roronoa Zoro",
  rarity: "Leader",
  category: "Leader",
  colors: ["Red"],
  attributes: ["Slash"],
  cost: 5,
  power: 5000,
  counter: null,
  types: ["Supernovas", "Straw Hat Crew"],
  effect: "[DON!! x1] [Your Turn] All of your Characters gain +1000 power.",
  trigger: null,
  // eslint-disable-next-line camelcase
  img_full_url:
    "https://en.onepiece-cardgame.com/images/cardlist/card/OP01-001.png",
  ...overrides,
})

export const rawPack = (
  language: CardLanguage,
  overrides: Partial<RawPack> = {},
): RawPack => ({
  language,
  packId: "569101",
  label: "OP-01",
  title: "ROMANCE DAWN",
  cards: [rawCard()],
  ...overrides,
})
