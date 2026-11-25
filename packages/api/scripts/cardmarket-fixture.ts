import { readFile } from "node:fs/promises"
import path from "node:path"
import type { CardmarketCatalog } from "../src/lib/prices/sync-prices"

const FIXTURE_DIR = path.resolve(import.meta.dirname, "../fixtures/cardmarket")

// The committed Cardmarket fixture (products, sealed products of their expansions and price guide of fixture cards).
export const fixtureCatalog = async (): Promise<CardmarketCatalog> => {
  const read = async (file: string) =>
    JSON.parse(await readFile(path.join(FIXTURE_DIR, file), "utf8")) as Record<
      string,
      never
    >
  const [products, sealed, prices] = await Promise.all([
    read("products_singles_18.json"),
    read("products_nonsingles_18.json"),
    read("price_guide_18.json"),
  ])

  return {
    products: products.products,
    sealed: sealed.products,
    priceGuides: prices.priceGuides,
    createdAt: prices.createdAt,
  }
}
