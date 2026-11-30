import type { Database } from "../../db"
import { catalogRefreshes } from "../../db/schema"
import type { CatalogRefreshScope } from "./constants"
import { expireCatalogRefreshes } from "./expire-catalog-refreshes"

// Records a running refresh, or returns null when one is already running (the
// Partial unique index refuses a second "running" row, even between two
// Requests at the same time).
export const startCatalogRefresh = async (
  db: Database,
  {
    startedBy,
    scope,
  }: { startedBy: string | null; scope: CatalogRefreshScope },
) => {
  await expireCatalogRefreshes(db)

  const refreshes = await db
    .insert(catalogRefreshes)
    .values({ startedBy, scope })
    .onConflictDoNothing()
    .returning()

  return refreshes.at(0) ?? null
}
