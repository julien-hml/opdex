import type { SetKind } from "../cards/constants"

// "OP01-001_p1" -> { code: "OP01-001", variant: "p1" }
export const parseOfficialId = (officialId: string) => {
  const [code = officialId, variant = ""] = officialId.split("_")

  return { code, variant }
}

// Pack ids are a 3-digit language prefix + a shared key:
// 569101 (en) / 550101 (jp) / 622101 (fr) -> "101" (OP-01).
export const setKeyFromPackId = (packId: string) => packId.slice(3)

// "OP01-001" -> "OP-01", "ST10-004" -> "ST-10", "P-001" -> "P"
const codeFromCardId = (cardId: string) => {
  const prefix = cardId.split("-")[0] ?? cardId
  const match = /^([A-Z]+)(\d+)$/u.exec(prefix)

  return match ? `${match[1]}-${match[2]}` : prefix
}

const mostCommon = (values: string[]) => {
  const counts = new Map<string, number>()

  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }

  return [...counts.entries()].sort((a, b) => b[1] - a[1]).at(0)?.[0]
}

const PROMO_KEY = "901"
const OTHER_KEY = "801"

// The pack label when there is one ("OP-01"), otherwise the most common card
// Prefix (Japanese packs have no titles), with fixed codes for promos.
export const setCodeFromPack = (
  key: string,
  label: string | null,
  cardIds: string[],
) => {
  if (label) {
    return label
  }

  if (key === PROMO_KEY) {
    return "P"
  }

  if (key === OTHER_KEY) {
    return "OTHER"
  }

  return mostCommon(cardIds.map(codeFromCardId)) ?? key
}

const KIND_BY_PREFIX: Partial<Record<string, SetKind>> = {
  OP: "booster",
  EB: "extra",
  PRB: "premium",
  ST: "starter",
  P: "promo",
}

// "OP-01" and "OP14-EB04" -> booster, "EB-02" -> extra…
export const setKindFromCode = (code: string): SetKind =>
  KIND_BY_PREFIX[/^[A-Z]+/u.exec(code)?.[0] ?? ""] ?? "other"

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&apos;": "'",
  "&quot;": '"',
  "&lt;": "<",
  "&gt;": ">",
  "&nbsp;": " ",
}

// The official sites double-encode some text ("&amp;apos;"): decode until stable.
export const decodeEntities = (text: string): string => {
  const decoded = text.replace(
    /&(?:amp|apos|quot|lt|gt|nbsp);/gu,
    (entity) => ENTITIES[entity] ?? entity,
  )

  return decoded === text ? decoded : decodeEntities(decoded)
}
