import { fixtureCatalog } from "../../scripts/cardmarket-fixture"
import type { Database } from "../../src/db"
import { syncPrices } from "../../src/lib/prices/sync-prices"

export const syncFixturePrices = (
  db: Database,
  options?: Parameters<typeof syncPrices>[2],
) => syncPrices(db, fixtureCatalog, options)
