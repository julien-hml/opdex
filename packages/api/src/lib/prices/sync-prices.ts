import { sql } from "drizzle-orm"
import type { Database } from "../../db"
import { cardPrices, cardPrints } from "../../db/schema"
import { japaneseExpansions } from "./markets"
import {
  type CardmarketPriceGuide,
  type CardmarketProduct,
  matchProducts,
  toPriceRow,
} from "./match-products"

// Cardmarket's public catalog files for One Piece (game 18), refreshed daily.
const CATALOG_BASE = "https://downloads.s3.cardmarket.com/productCatalog"

export type CardmarketCatalog = {
  products: CardmarketProduct[]
  // Sealed products: only used to tell Japanese expansions apart.
  sealed: CardmarketProduct[]
  priceGuides: CardmarketPriceGuide[]
  createdAt: string
}

export type CatalogSource = () => Promise<CardmarketCatalog>

export const cardmarketSource =
  (fetchFn: typeof fetch = fetch): CatalogSource =>
  async () => {
    const [products, sealed, prices] = await Promise.all(
      [
        `${CATALOG_BASE}/productList/products_singles_18.json`,
        `${CATALOG_BASE}/productList/products_nonsingles_18.json`,
        `${CATALOG_BASE}/priceGuide/price_guide_18.json`,
      ].map(async (url) => {
        const response = await fetchFn(url)

        if (!response.ok) {
          throw new Error(`Cardmarket catalog ${url}: ${response.status}`)
        }

        return response.json() as Promise<Record<string, unknown>>
      }),
    )

    return {
      products: products.products as CardmarketProduct[],
      sealed: sealed.products as CardmarketProduct[],
      priceGuides: prices.priceGuides as CardmarketPriceGuide[],
      createdAt: prices.createdAt as string,
    }
  }

const BATCH_SIZE = 500

// Matches every print to its Cardmarket product in each market (English,
// Japanese) and upserts the prices.
export const syncPrices = async (db: Database, source: CatalogSource) => {
  const catalog = await source()
  const prints = await db
    .select({ printId: cardPrints.id, officialId: cardPrints.officialId })
    .from(cardPrints)
  const guides = new Map(catalog.priceGuides.map((g) => [g.idProduct, g]))
  const pricedAt = new Date(catalog.createdAt)
  const japanese = japaneseExpansions(catalog.sealed)
  const matches = matchProducts(catalog.products, prints, {
    trendOf: (idProduct) => guides.get(idProduct)?.trend ?? null,
    marketOfExpansion: (idExpansion) =>
      japanese.has(idExpansion) ? "jp" : "en",
  })
  const rows = matches.flatMap(({ printId, market, idProduct }) => {
    const guide = guides.get(idProduct)

    return guide
      ? [
          {
            printId,
            market,
            cardmarketProductId: idProduct,
            pricedAt,
            ...toPriceRow(guide),
          },
        ]
      : []
  })

  for (let start = 0; start < rows.length; start += BATCH_SIZE) {
    // eslint-disable-next-line no-await-in-loop
    await db
      .insert(cardPrices)
      .values(rows.slice(start, start + BATCH_SIZE))
      .onConflictDoUpdate({
        target: [cardPrices.printId, cardPrices.market],
        set: {
          cardmarketProductId: sql`excluded.cardmarket_product_id`,
          low: sql`excluded.low`,
          trend: sql`excluded.trend`,
          avg1: sql`excluded.avg1`,
          avg7: sql`excluded.avg7`,
          avg30: sql`excluded.avg30`,
          pricedAt: sql`excluded.priced_at`,
          updatedAt: new Date(),
        },
      })
  }

  return { prints: prints.length, priced: rows.length, pricedAt }
}
