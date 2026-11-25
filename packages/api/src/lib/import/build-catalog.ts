import { CARD_LANGUAGES } from "../cards/constants"
import {
  decodeEntities,
  parseOfficialId,
  setCodeFromPack,
  setKeyFromPackId,
  setKindFromCode,
} from "./parse"
import type {
  Catalog,
  CatalogCard,
  CatalogLocalization,
  CatalogPrint,
  CatalogSet,
  RawCard,
  RawPack,
} from "./types"

const languageRank = (pack: RawPack) => CARD_LANGUAGES.indexOf(pack.language)

const decodeOrNull = (text: string | null) => text && decodeEntities(text)

const toCard = (raw: RawCard, code: string): CatalogCard => ({
  code,
  category: raw.category,
  colors: raw.colors,
  attributes: raw.attributes,
  cost: raw.cost,
  power: raw.power,
  counter: raw.counter,
})

const toLocalization = (raw: RawCard, pack: RawPack): CatalogLocalization => ({
  officialId: raw.id,
  setKey: setKeyFromPackId(pack.packId),
  language: pack.language,
  name: decodeEntities(raw.name),
  effect: decodeOrNull(raw.effect),
  trigger: decodeOrNull(raw.trigger),
  types: raw.types.map(decodeEntities),
  imageUrl: raw.img_full_url,
})

// Codes are used in URLs: a derived code colliding with another set (JP-only
// Products reprinting ST-01…) falls back to a code built from the pack key.
const uniqueCode = (code: string, key: string, used: Set<string>) =>
  used.has(code) ? `PK-${key}` : code

const buildSets = (packs: RawPack[]) => {
  const sets = new Map<string, CatalogSet>()
  const usedCodes = new Set<string>()
  const labelled = [...packs].sort(
    (a, b) => Number(!a.label) - Number(!b.label),
  )

  for (const pack of labelled) {
    const key = setKeyFromPackId(pack.packId)
    let set = sets.get(key)

    if (!set) {
      const derived = setCodeFromPack(
        key,
        pack.label,
        pack.cards.map((c) => c.id),
      )
      const code = uniqueCode(derived, key, usedCodes)

      set = { key, code, kind: setKindFromCode(code), releases: [] }
      usedCodes.add(code)
      sets.set(key, set)
    }

    set.releases.push({
      language: pack.language,
      packId: pack.packId,
      name: decodeOrNull(pack.title),
    })
  }

  return [...sets.values()]
}

// Merge the three language datasets into one catalog. English (then Japanese,
// Then French) wins for language-independent data (stats, rarity, set).
export const buildCatalog = (packs: RawPack[]): Catalog => {
  const ordered = [...packs].sort((a, b) => languageRank(a) - languageRank(b))
  const cards = new Map<string, CatalogCard>()
  const prints = new Map<string, CatalogPrint>()
  const localizations = new Map<string, CatalogLocalization>()

  for (const pack of ordered) {
    for (const raw of pack.cards) {
      const { code, variant } = parseOfficialId(raw.id)

      if (!cards.has(code)) {
        cards.set(code, toCard(raw, code))
      }

      if (!prints.has(raw.id)) {
        prints.set(raw.id, {
          officialId: raw.id,
          cardCode: code,
          setKey: setKeyFromPackId(pack.packId),
          variant,
          rarity: raw.rarity,
        })
      }

      localizations.set(
        `${raw.id}:${pack.language}`,
        localizations.get(`${raw.id}:${pack.language}`) ??
          toLocalization(raw, pack),
      )
    }
  }

  return {
    sets: buildSets(ordered),
    cards: [...cards.values()],
    prints: [...prints.values()],
    localizations: [...localizations.values()],
  }
}
