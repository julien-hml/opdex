import { cardmarketPaths } from "./cardmarket-paths"
import { cardCodeFromProductName } from "./code-products"
import { japaneseExpansions } from "./markets"
import { toPriceRow } from "./match-products"
import type { CardmarketCatalog } from "./sync-prices"

// Every Cardmarket product of a card number, oldest first, for an admin
// Choosing a print's product: its expansion (named when its page address is
// Known, else only its id: promos), the market it is filed in (promo
// Expansions mix Japanese and English products, so a guess), when Cardmarket
// Added it, its page and its prices (euro cents).
export const cardmarketCandidates = (
  catalog: CardmarketCatalog,
  code: string,
) => {
  const japanese = japaneseExpansions(catalog.sealed)
  const paths = cardmarketPaths(catalog.products, catalog.sealed)
  const guides = new Map(catalog.priceGuides.map((g) => [g.idProduct, g]))

  return catalog.products
    .filter((product) => cardCodeFromProductName(product.name) === code)
    .sort((a, b) => a.idProduct - b.idProduct)
    .map((product) => {
      const path = paths.get(product.idProduct) ?? null
      const guide = guides.get(product.idProduct)

      return {
        idProduct: product.idProduct,
        idExpansion: product.idExpansion,
        market: japanese.has(product.idExpansion) ? "jp" : "en",
        // "Products/Singles/Romance-Dawn/…" -> "Romance Dawn"
        expansion: path?.split("/")[2]?.replaceAll("-", " ") ?? null,
        dateAdded: product.dateAdded?.slice(0, 10) ?? null,
        path,
        trend: guide ? toPriceRow(guide).trend : null,
        low: guide ? toPriceRow(guide).low : null,
      }
    })
}

export type CardmarketCandidate = ReturnType<
  typeof cardmarketCandidates
>[number]
