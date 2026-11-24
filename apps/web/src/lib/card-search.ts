import {
  CATEGORIES,
  COLORS,
  type Category,
  type Color,
  RARITIES,
  type Rarity,
} from "@opdex/api/constants"
import { type CardLanguage, isCardLanguage } from "./cards"

export type CardListSearch = {
  lang?: CardLanguage
  q?: string
  set?: string
  color?: Color
  category?: Category
  rarity?: Rarity
  // Print id of the card open in the detail dialog.
  card?: string
}

const oneOf = <T extends string>(values: readonly T[], value: unknown) =>
  values.includes(value as T) ? (value as T) : null

const text = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim().slice(0, 100) : null

// Keep only known, valid params (anything else is dropped from the URL).
export const parseCardListSearch = (
  search: Record<string, unknown>,
): CardListSearch => {
  const parsed = {
    lang: isCardLanguage(search.lang) ? search.lang : null,
    q: text(search.q),
    set: text(search.set),
    color: oneOf(COLORS, search.color),
    category: oneOf(CATEGORIES, search.category),
    rarity: oneOf(RARITIES, search.rarity),
    card: text(search.card),
  }

  return Object.fromEntries(
    Object.entries(parsed).filter(([, value]) => value !== null),
  )
}
