import { desc } from "drizzle-orm"
import type { Database } from "../../db"
import { catalogRefreshes } from "../../db/schema"
import { expireCatalogRefreshes } from "./expire-catalog-refreshes"

// The latest refresh (running or finished), null before the first one.
export const getCatalogRefresh = async (db: Database) => {
  await expireCatalogRefreshes(db)

  const refreshes = await db
    .select()
    .from(catalogRefreshes)
    .orderBy(desc(catalogRefreshes.startedAt))
    .limit(1)

  return refreshes.at(0) ?? null
}
