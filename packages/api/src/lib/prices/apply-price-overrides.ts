import type { PriceMarket } from "./markets"
import type { ProductMatch } from "./match-products"

type PriceOverride = {
  printId: string
  market: PriceMarket
  cardmarketProductId: number
  cardmarketPath: string | null
}

// The automatic matches with the products admins chose in their place, and
// The prints only an admin's choice prices (promos). `path`: the page the
// Admin gave, if any.
export const applyPriceOverrides = (
  matches: ProductMatch[],
  overrides: PriceOverride[],
) => {
  const chosen = new Set(overrides.map((o) => `${o.printId}:${o.market}`))

  return [
    ...matches
      .filter((match) => !chosen.has(`${match.printId}:${match.market}`))
      .map((match) => ({ ...match, path: null })),
    ...overrides.map((override) => ({
      printId: override.printId,
      market: override.market,
      idProduct: override.cardmarketProductId,
      path: override.cardmarketPath,
    })),
  ]
}
