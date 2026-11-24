import { sql } from "drizzle-orm"
import type { Database } from "../../db"
import { cardPrices, cardPrints } from "../../db/schema"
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
  priceGuides: CardmarketPriceGuide[]
  createdAt: string
}

export type CatalogSource = () => Promise<CardmarketCatalog>

export const cardmarketSource =
  (fetchFn: typeof fetch = fetch): CatalogSource =>
  async () => {
    const [products, prices] = await Promise.all(
      [
        `${CATALOG_BASE}/productList/products_singles_18.json`,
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
      priceGuides: prices.priceGuides as CardmarketPriceGuide[],
      createdAt: prices.createdAt as string,
    }
  }

const BATCH_SIZE = 500

// Matches every print to its Cardmarket product and upserts its prices.
export const syncPrices = async (db: Database, source: CatalogSource) => {
  const catalog = await source()
  const prints = await db
    .select({ printId: cardPrints.id, officialId: cardPrints.officialId })
    .from(cardPrints)
  const guides = new Map(catalog.priceGuides.map((g) => [g.idProduct, g]))
  const pricedAt = new Date(catalog.createdAt)
  const trendOf = (idProduct: number) => guides.get(idProduct)?.trend ?? null
  const rows = [...matchProducts(catalog.products, prints, trendOf)].flatMap(
    ([printId, productId]) => {
      const guide = guides.get(productId)

      return guide
        ? [
            {
              printId,
              cardmarketProductId: productId,
              pricedAt,
              ...toPriceRow(guide),
            },
          ]
        : []
    },
  )

  for (let start = 0; start < rows.length; start += BATCH_SIZE) {
    // eslint-disable-next-line no-await-in-loop
    await db
      .insert(cardPrices)
      .values(rows.slice(start, start + BATCH_SIZE))
      .onConflictDoUpdate({
        target: cardPrices.printId,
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
