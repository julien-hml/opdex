import { and, eq, lt } from "drizzle-orm"
import type { Database } from "../../db"
import { catalogRefreshes } from "../../db/schema"
import { CATALOG_REFRESH_TIMEOUT_MS } from "./constants"

// Marks failed the refreshes still "running" past the timeout: their Worker
// Was stopped before it could record the outcome.
export const expireCatalogRefreshes = (db: Database, now = new Date()) =>
  db
    .update(catalogRefreshes)
    .set({ status: "failed", finishedAt: now, error: "Timed out" })
    .where(
      and(
        eq(catalogRefreshes.status, "running"),
        lt(
          catalogRefreshes.startedAt,
          new Date(now.getTime() - CATALOG_REFRESH_TIMEOUT_MS),
        ),
      ),
    )
