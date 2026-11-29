import { parseOfficialId } from "../import/parse"
import {
  type CardmarketProduct,
  type CodeProducts,
  type TrendOf,
  orderProducts,
  productsByCode,
} from "./code-products"
import { PRICE_MARKETS, type PriceMarket } from "./markets"
import { setExpansions } from "./set-expansions"

export type CardmarketPriceGuide = {
  idProduct: number
  low: number | null
  trend: number | null
  avg1: number | null
  avg7: number | null
  avg30: number | null
}

// A print as one market sells it: in the set that market's languages
// Released it in (English / French copies, or Japanese ones).
export type PrintRef = {
  printId: string
  officialId: string
  market: PriceMarket
  setId: string
}

export type ProductMatch = {
  printId: string
  market: PriceMarket
  idProduct: number
}

type MatchOptions = {
  trendOf: TrendOf
  // Which market an expansion sells (English unless proven Japanese), null
  // For the ones not priced (Asia region prints).
  marketOfExpansion: (idExpansion: number) => PriceMarket | null
}

// "" (base) first, then parallels p1, p2… in order. Reprints (_r1…) and other
// Variants are not matched: their Cardmarket product cannot be told apart.
const parallelRank = (variant: string) => {
  if (variant === "") {
    return 0
  }

  const match = /^p(\d+)$/u.exec(variant)

  return match ? Number(match[1]) : null
}

type Ranked = PrintRef & { code: string; rank: number }

// The matchable prints (base, parallels) of one market, grouped by set and
// Code, each group in print order.
const groupPrints = (prints: PrintRef[]) => {
  const groups = new Map<string, Ranked[]>()

  for (const print of prints) {
    const { code, variant } = parseOfficialId(print.officialId)
    const rank = parallelRank(variant)

    if (rank !== null) {
      const key = `${print.setId}:${code}`

      groups.set(key, [...(groups.get(key) ?? []), { ...print, code, rank }])
    }
  }

  return [...groups.values()].map((group) =>
    group.sort((a, b) => a.rank - b.rank),
  )
}

// The products of one set's prints of a code.
const matchGroup = (
  group: Ranked[],
  byExpansion: CodeProducts,
  { expansion, trendOf }: { expansion: number | null; trendOf: TrendOf },
) => {
  const [homeExpansion = null] = byExpansion.keys()
  const withBase = group.some((print) => print.rank === 0)
  // The code's first expansion: a parallel keeps its number there (p2 is the
  // Third product). Also the fallback of a set Cardmarket files elsewhere
  // (promos).
  const home = orderProducts(
    homeExpansion === null ? [] : (byExpansion.get(homeExpansion) ?? []),
    { withBase: true, trendOf },
  )
  // A later expansion reprinting the code: its products in print order.
  const reprints =
    expansion === null || expansion === homeExpansion
      ? []
      : orderProducts(byExpansion.get(expansion) ?? [], { withBase, trendOf })

  return group.flatMap((print, index) => {
    const product = reprints.at(index) ?? home.at(print.rank)

    return product ? [{ print, product }] : []
  })
}

const matchMarket = (
  market: PriceMarket,
  { products, prints }: { products: CardmarketProduct[]; prints: PrintRef[] },
  trendOf: TrendOf,
): ProductMatch[] => {
  const byCode = productsByCode(products)
  const expansions = setExpansions(
    prints,
    new Map(
      [...byCode].map(([code, byExpansion]) => [
        code,
        new Set(byExpansion.keys()),
      ]),
    ),
  )

  return groupPrints(prints).flatMap((group) => {
    const [first] = group as [Ranked]

    return matchGroup(
      group,
      byCode.get(first.code) ?? new Map<number, CardmarketProduct[]>(),
      {
        expansion: expansions.get(first.setId) ?? null,
        trendOf,
      },
    ).map(({ print, product }) => ({
      printId: print.printId,
      market,
      idProduct: product.idProduct,
    }))
  })
}

// Each print -> its Cardmarket product in every market that sells it. A
// Reprint is looked up in its own set's expansion ("Heroines Edition Vol.2"
// For EB-05's OP01-016_p10), not in the card's first one.
export const matchProducts = (
  products: CardmarketProduct[],
  prints: PrintRef[],
  { trendOf, marketOfExpansion }: MatchOptions,
): ProductMatch[] =>
  PRICE_MARKETS.flatMap((market) =>
    matchMarket(
      market,
      {
        products: products.filter(
          (product) => marketOfExpansion(product.idExpansion) === market,
        ),
        prints: prints.filter((print) => print.market === market),
      },
      trendOf,
    ),
  )

const toCents = (euros: number | null) =>
  euros === null ? null : Math.round(euros * 100)

export const toPriceRow = (guide: CardmarketPriceGuide) => ({
  low: toCents(guide.low),
  trend: toCents(guide.trend),
  avg1: toCents(guide.avg1),
  avg7: toCents(guide.avg7),
  avg30: toCents(guide.avg30),
})
