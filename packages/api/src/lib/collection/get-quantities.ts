import { and, eq } from "drizzle-orm"
import type { Database } from "../../db"
import { collectionItems } from "../../db/schema"
import type { CardLanguage } from "../cards/constants"

// Copies owned per print in one language: overlays card grids (badges).
export const getQuantities = async (
  db: Database,
  { userId, language }: { userId: string; language: CardLanguage },
) => {
  const rows = await db
    .select({
      printId: collectionItems.printId,
      quantity: collectionItems.quantity,
    })
    .from(collectionItems)
    .where(
      and(
        eq(collectionItems.userId, userId),
        eq(collectionItems.language, language),
      ),
    )

  return Object.fromEntries(rows.map((row) => [row.printId, row.quantity]))
}

// Copies owned of one print, per language (detail dialog controls).
export const getPrintQuantities = async (
  db: Database,
  { userId, printId }: { userId: string; printId: string },
) => {
  const rows = await db
    .select({
      language: collectionItems.language,
      quantity: collectionItems.quantity,
    })
    .from(collectionItems)
    .where(
      and(
        eq(collectionItems.userId, userId),
        eq(collectionItems.printId, printId),
      ),
    )

  return Object.fromEntries(
    rows.map((row) => [row.language, row.quantity]),
  ) as Partial<Record<CardLanguage, number>>
}
