import type { Database } from "../../db"
import { importCardCatalog } from "../import/import-card-catalog"
import { logger } from "../logger/logger"
import { cardmarketSource, syncPrices } from "../prices/sync-prices"
import type { CatalogRefreshResult, CatalogRefreshScope } from "./constants"

const importCards = (db: Database) => importCardCatalog(db)

const syncCardmarket = async (db: Database) => {
  const prices = await syncPrices(db, cardmarketSource())

  return { ...prices, pricedAt: prices.pricedAt.toISOString() }
}

// Imports the card catalog (new sets and languages), syncs Cardmarket prices
// Against it, or both ("all", the daily cron): then a failed import is logged
// And does not keep prices from being synced. Any other failure throws.
export const runCatalogRefresh = async (
  db: Database,
  scope: CatalogRefreshScope,
): Promise<CatalogRefreshResult> => {
  if (scope === "cards") {
    return { cards: await importCards(db), prices: null }
  }

  if (scope === "prices") {
    return { cards: null, prices: await syncCardmarket(db) }
  }

  const cards = await importCards(db).catch((err: unknown) => {
    logger.error({ err: String(err) }, "Card catalog import failed")

    return null
  })

  return { cards, prices: await syncCardmarket(db) }
}
