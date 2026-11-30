import { eq } from "drizzle-orm"
import type { Database } from "../../db"
import { catalogRefreshes } from "../../db/schema"
import type { CatalogRefreshResult } from "./constants"
import { runCatalogRefresh } from "./run-catalog-refresh"

// Runs a started refresh and records its outcome (result or error) on its row.
// Rethrows a failure once recorded.
export const recordCatalogRefresh = async (
  db: Database,
  refreshId: string,
): Promise<CatalogRefreshResult> => {
  const finish = (values: Partial<typeof catalogRefreshes.$inferInsert>) =>
    db
      .update(catalogRefreshes)
      .set({ ...values, finishedAt: new Date() })
      .where(eq(catalogRefreshes.id, refreshId))

  try {
    const result = await runCatalogRefresh(db)

    await finish({ status: "succeeded", result })

    return result
  } catch (err) {
    await finish({ status: "failed", error: String(err) })
    throw err
  }
}
