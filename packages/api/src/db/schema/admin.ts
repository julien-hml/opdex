import { sql } from "drizzle-orm"
import {
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"
import {
  CATALOG_REFRESH_SCOPES,
  CATALOG_REFRESH_STATUSES,
  type CatalogRefreshResult,
} from "../../lib/admin/constants"
import { id } from "../utils"
import { users } from "./auth"

export const catalogRefreshScope = pgEnum(
  "catalog_refresh_scope",
  CATALOG_REFRESH_SCOPES,
)

export const catalogRefreshStatus = pgEnum(
  "catalog_refresh_status",
  CATALOG_REFRESH_STATUSES,
)

// Each catalog refresh (card import + Cardmarket prices), from an admin or the
// Daily cron. At most one runs at a time (partial unique index), so a refresh
// Started from a page that was reloaded since is still seen as running.
export const catalogRefreshes = pgTable(
  "catalog_refreshes",
  {
    id: id(),
    status: catalogRefreshStatus().notNull().default("running"),
    scope: catalogRefreshScope().notNull().default("all"),
    // The admin who started it, null for the daily cron.
    startedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    startedAt: timestamp().defaultNow().notNull(),
    finishedAt: timestamp(),
    result: jsonb().$type<CatalogRefreshResult>(),
    error: text(),
  },
  (table) => [
    uniqueIndex("catalog_refreshes_one_running")
      .on(table.status)
      .where(sql`${table.status} = 'running'`),
  ],
)
