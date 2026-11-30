import {
  type CardmarketProduct,
  type CodeProducts,
  type TrendOf,
  orderProducts,
  productsByCode,
} from "./code-products"
import { type PrintRef, type Ranked, groupPrints } from "./group-prints"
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

export type ProductMatch = {
  printId: string
  market: PriceMarket
  idProduct: number
}

type MatchOptions = {
  trendOf: TrendOf
  // Which market an expansion sells (English unless proven Japanese).
  marketOfExpansion: (idExpansion: number) => PriceMarket
}

// The prints matched by their place among the products of the set's
// Expansion. Reprints are only told apart that way, so they are only matched
// When the expansion has one product per print of the code (PRB-02), French
// Only prints aside if need be (French PRB-01 has arts of its own); otherwise
// The base print and parallels are.
const byPlace = (prints: Ranked[], products: number) =>
  [prints, prints.filter((print) => print.language !== "fr")].find(
    (candidates) => candidates.length === products,
  ) ?? prints.filter((print) => print.rank !== null)

// The products of one set's prints of a code.
const matchGroup = (
  prints: Ranked[],
  byExpansion: CodeProducts,
  { expansion, trendOf }: { expansion: number | null; trendOf: TrendOf },
) => {
  const [homeExpansion = null] = byExpansion.keys()
  const setProducts =
    expansion === null || expansion === homeExpansion
      ? []
      : (byExpansion.get(expansion) ?? [])
  const group = byPlace(prints, setProducts.length)
  // The parallels left out: by their number in the home expansion.
  const others = prints.flatMap((print) =>
    print.rank === null || group.includes(print)
      ? []
      : [{ print, rank: print.rank }],
  )
  const withBase = group.some((print) => print.order < 1)
  // The code's first expansion: a parallel keeps its number there (p2 is the
  // Third product). Also the fallback of a set Cardmarket files elsewhere
  // (promos).
  const home = orderProducts(
    homeExpansion === null ? [] : (byExpansion.get(homeExpansion) ?? []),
    { withBase: true, trendOf },
  )
  // A later expansion reprinting the code: its products in print order.
  const reprints = orderProducts(setProducts, { withBase, trendOf })

  return [
    ...group.map((print, index) => ({
      print,
      product:
        reprints.at(index) ??
        (print.rank === null ? null : home.at(print.rank)),
    })),
    ...others.map(({ print, rank }) => ({ print, product: home.at(rank) })),
  ].flatMap(({ print, product }) => (product ? [{ print, product }] : []))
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
