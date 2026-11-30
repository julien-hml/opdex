import { eq, sql } from "drizzle-orm"
import type { Database } from "../../db"
import {
  cardPriceOverrides,
  cardPrices,
  cardPrintLocalizations,
  cardPrints,
} from "../../db/schema"
import { CARD_LANGUAGES } from "../cards/constants"
import { applyPriceOverrides } from "./apply-price-overrides"
import { cardmarketPaths } from "./cardmarket-paths"
import type { CardmarketProduct } from "./code-products"
import type { PrintRef } from "./group-prints"
import { japaneseExpansions, marketOf } from "./markets"
import {
  type CardmarketPriceGuide,
  matchProducts,
  toPriceRow,
} from "./match-products"
import { recordPriceHistory } from "./record-price-history"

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

// Every print once per market, in the set that market's first language
// Released it in (English before French).
const printsByMarket = async (db: Database): Promise<PrintRef[]> => {
  const rows = await db
    .select({
      printId: cardPrints.id,
      officialId: cardPrints.officialId,
      language: cardPrintLocalizations.language,
      setId: cardPrintLocalizations.setId,
    })
    .from(cardPrintLocalizations)
    .innerJoin(cardPrints, eq(cardPrints.id, cardPrintLocalizations.printId))
  const refs = new Map<string, PrintRef>()

  for (const row of rows.sort(
    (a, b) =>
      CARD_LANGUAGES.indexOf(a.language) - CARD_LANGUAGES.indexOf(b.language),
  )) {
    const market = marketOf(row.language)
    const key = `${row.printId}:${market}`

    if (!refs.has(key)) {
      refs.set(key, { ...row, market })
    }
  }

  return [...refs.values()]
}

// Matches every print to its Cardmarket product in each market (English,
// Japanese) and upserts the prices. With `printIds`, only those prints' prices
// Are written (an admin refreshing one card): the matching still sees every
// Print, since a set's Cardmarket expansion is chosen from all its cards.
export const syncPrices = async (
  db: Database,
  source: CatalogSource,
  { printIds }: { printIds?: string[] } = {},
) => {
  const catalog = await source()
  const prints = await printsByMarket(db)
  const guides = new Map(catalog.priceGuides.map((g) => [g.idProduct, g]))
  const pricedAt = new Date(catalog.createdAt)
  const japanese = japaneseExpansions(catalog.sealed)
  const paths = cardmarketPaths(catalog.products, catalog.sealed)
  const matches = applyPriceOverrides(
    matchProducts(catalog.products, prints, {
      trendOf: (idProduct) => guides.get(idProduct)?.trend ?? null,
      marketOfExpansion: (idExpansion) =>
        japanese.has(idExpansion) ? "jp" : "en",
    }),
    await db.select().from(cardPriceOverrides),
  )
  const wanted = printIds && new Set(printIds)
  const rows = matches.flatMap(({ printId, market, idProduct, path }) => {
    const guide = guides.get(idProduct)

    if (wanted && !wanted.has(printId)) {
      return []
    }

    return guide
      ? [
          {
            printId,
            market,
            cardmarketProductId: idProduct,
            cardmarketPath: path ?? paths.get(idProduct) ?? null,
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
          cardmarketPath: sql`excluded.cardmarket_path`,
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

  const history = await recordPriceHistory(db, rows, {
    // The guide's own day, in UTC.
    pricedOn: pricedAt.toISOString().slice(0, 10),
    printIds,
  })

  return {
    history,
    prints: wanted?.size ?? new Set(prints.map((print) => print.printId)).size,
    priced: rows.length,
    pricedAt,
  }
}
