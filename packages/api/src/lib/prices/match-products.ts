import { parseOfficialId } from "../import/parse"

export type CardmarketProduct = {
  idProduct: number
  name: string
  idExpansion: number
}

export type CardmarketPriceGuide = {
  idProduct: number
  low: number | null
  trend: number | null
  avg1: number | null
  avg7: number | null
  avg30: number | null
}

export type PrintRef = { printId: string; officialId: string }

// "Shanks (OP01-120)" -> "OP01-120"
export const cardCodeFromProductName = (name: string) =>
  /\(([A-Z0-9]+-\d+)\)/u.exec(name)?.[1] ?? null

// "" (base) first, then parallels p1, p2… in order. Reprints (_r1…) and other
// Variants are not matched: their Cardmarket product cannot be told apart.
const parallelRank = (variant: string) => {
  if (variant === "") {
    return 0
  }

  const match = /^p(\d+)$/u.exec(variant)

  return match ? Number(match[1]) : null
}

const groupByCode = (products: CardmarketProduct[]) => {
  const groups = new Map<string, CardmarketProduct[]>()

  for (const product of products) {
    const code = cardCodeFromProductName(product.name)

    if (code) {
      groups.set(code, [...(groups.get(code) ?? []), product])
    }
  }

  return groups
}

type TrendOf = (idProduct: number) => number | null

// Products of a code in its home expansion (the one holding its first
// Product). The base print is the most common, so the cheapest one; the
// Parallels follow in creation order.
const homeProducts = (products: CardmarketProduct[], trendOf: TrendOf) => {
  const sorted = [...products].sort((a, b) => a.idProduct - b.idProduct)
  const home = sorted.filter(
    (product) => product.idExpansion === sorted[0]?.idExpansion,
  )
  const price = (product: CardmarketProduct) =>
    trendOf(product.idProduct) ?? Number.POSITIVE_INFINITY
  const base = home.reduce<CardmarketProduct | null>(
    (cheapest, product) =>
      cheapest && price(cheapest) <= price(product) ? cheapest : product,
    null,
  )

  return base ? [base, ...home.filter((product) => product !== base)] : []
}

// Print id -> Cardmarket product id.
export const matchProducts = (
  products: CardmarketProduct[],
  prints: PrintRef[],
  trendOf: TrendOf,
) => {
  const groups = groupByCode(products)
  const matches = new Map<string, number>()

  for (const print of prints) {
    const { code, variant } = parseOfficialId(print.officialId)
    const rank = parallelRank(variant)
    const product =
      rank === null
        ? null
        : homeProducts(groups.get(code) ?? [], trendOf).at(rank)

    if (product) {
      matches.set(print.printId, product.idProduct)
    }
  }

  return matches
}

const toCents = (euros: number | null) =>
  euros === null ? null : Math.round(euros * 100)

export const toPriceRow = (guide: CardmarketPriceGuide) => ({
  low: toCents(guide.low),
  trend: toCents(guide.trend),
  avg1: toCents(guide.avg1),
  avg7: toCents(guide.avg7),
  avg30: toCents(guide.avg30),
})
