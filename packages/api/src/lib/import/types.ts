import type { CardLanguage, SetKind } from "../cards/constants"

// Shape of a card in the punk-records dataset (generated from the official
// Bandai card lists). Stats are normalized to English in every language.
export type RawCard = {
  id: string
  pack_id: string
  name: string
  rarity: string
  category: string
  colors: string[]
  attributes: string[]
  cost: number | null
  power: number | null
  counter: number | null
  types: string[]
  effect: string | null
  trigger: string | null
  img_full_url: string
}

export type RawPack = {
  language: CardLanguage
  packId: string
  label: string | null
  title: string | null
  cards: RawCard[]
}

export type CatalogSet = {
  key: string
  code: string
  kind: SetKind
  releases: { language: CardLanguage; packId: string; name: string | null }[]
}

export type CatalogCard = {
  code: string
  category: string
  colors: string[]
  attributes: string[]
  cost: number | null
  power: number | null
  counter: number | null
}

export type CatalogPrint = {
  officialId: string
  cardCode: string
  setKey: string
  variant: string
  rarity: string
}

export type CatalogLocalization = {
  officialId: string
  // The set this language released the print in (can differ per language).
  setKey: string
  language: CardLanguage
  name: string
  effect: string | null
  trigger: string | null
  types: string[]
  imageUrl: string
}

export type Catalog = {
  sets: CatalogSet[]
  cards: CatalogCard[]
  prints: CatalogPrint[]
  localizations: CatalogLocalization[]
}
