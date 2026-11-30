import { eq } from "drizzle-orm"
import type { Database } from "../../db"
import { catalogRefreshes } from "../../db/schema"
import type { CatalogRefreshResult, CatalogRefreshScope } from "./constants"
import { runCatalogRefresh } from "./run-catalog-refresh"

// Runs a started refresh and records its outcome (result or error) on its row.
// Rethrows a failure once recorded.
export const recordCatalogRefresh = async (
  db: Database,
  { id, scope }: { id: string; scope: CatalogRefreshScope },
): Promise<CatalogRefreshResult> => {
  const finish = (values: Partial<typeof catalogRefreshes.$inferInsert>) =>
    db
      .update(catalogRefreshes)
      .set({ ...values, finishedAt: new Date() })
      .where(eq(catalogRefreshes.id, id))

  try {
    const result = await runCatalogRefresh(db, scope)

    await finish({ status: "succeeded", result })

    return result
  } catch (err) {
    await finish({ status: "failed", error: String(err) })
    throw err
  }
}
