import { and, eq } from "drizzle-orm"
import type { Database } from "../../db"
import { wantedItems } from "../../db/schema"
import type { CardLanguage } from "../cards/constants"

type Scope = { userId: string; language: CardLanguage }

// Print ids the user wants in a language: hearts on card grids.
export const getWantedPrintIds = async (db: Database, scope: Scope) => {
  const rows = await db
    .select({ printId: wantedItems.printId })
    .from(wantedItems)
    .where(
      and(
        eq(wantedItems.userId, scope.userId),
        eq(wantedItems.language, scope.language),
      ),
    )

  return rows.map((row) => row.printId)
}

// Adds a print to (or removes it from) the wanted list; idempotent.
export const setWanted = async (
  db: Database,
  { wanted, ...key }: Scope & { printId: string; wanted: boolean },
) => {
  if (wanted) {
    await db.insert(wantedItems).values(key).onConflictDoNothing()
  } else {
    await db
      .delete(wantedItems)
      .where(
        and(
          eq(wantedItems.userId, key.userId),
          eq(wantedItems.printId, key.printId),
          eq(wantedItems.language, key.language),
        ),
      )
  }

  return { ...key, wanted }
}
