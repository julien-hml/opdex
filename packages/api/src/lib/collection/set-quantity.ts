import { and, eq } from "drizzle-orm"
import type { Database } from "../../db"
import { cardPrintLocalizations, collectionItems } from "../../db/schema"
import type { CardLanguage } from "../cards/constants"

type CollectionKey = {
  userId: string
  printId: string
  language: CardLanguage
}

// A copy can only be owned in a language the print was released in.
export const isPrintReleasedIn = async (
  db: Database,
  { printId, language }: Omit<CollectionKey, "userId">,
) => {
  const rows = await db
    .select({ printId: cardPrintLocalizations.printId })
    .from(cardPrintLocalizations)
    .where(
      and(
        eq(cardPrintLocalizations.printId, printId),
        eq(cardPrintLocalizations.language, language),
      ),
    )
    .limit(1)

  return rows.length > 0
}

// Sets the number of copies owned; 0 removes the print from the collection.
export const setQuantity = async (
  db: Database,
  { quantity, ...key }: CollectionKey & { quantity: number },
) => {
  if (quantity === 0) {
    await db
      .delete(collectionItems)
      .where(
        and(
          eq(collectionItems.userId, key.userId),
          eq(collectionItems.printId, key.printId),
          eq(collectionItems.language, key.language),
        ),
      )

    return { ...key, quantity: 0 }
  }

  await db
    .insert(collectionItems)
    .values({ ...key, quantity })
    .onConflictDoUpdate({
      target: [
        collectionItems.userId,
        collectionItems.printId,
        collectionItems.language,
      ],
      set: { quantity, updatedAt: new Date() },
    })

  return { ...key, quantity }
}
