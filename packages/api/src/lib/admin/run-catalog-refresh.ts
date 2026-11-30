import type { Database } from "../../db"
import { importCardCatalog } from "../import/import-card-catalog"
import { logger } from "../logger/logger"
import { cardmarketSource, syncPrices } from "../prices/sync-prices"
import type { CatalogRefreshResult } from "./constants"

// Imports the card catalog (new sets and languages), then syncs Cardmarket
// Prices against it. A failed import is logged and does not keep prices from
// Being synced; a failed price sync throws.
export const runCatalogRefresh = async (
  db: Database,
): Promise<CatalogRefreshResult> => {
  const cards = await importCardCatalog(db).catch((err: unknown) => {
    logger.error({ err: String(err) }, "Card catalog import failed")

    return null
  })
  const prices = await syncPrices(db, cardmarketSource())

  return {
    cards,
    prices: { ...prices, pricedAt: prices.pricedAt.toISOString() },
  }
}
