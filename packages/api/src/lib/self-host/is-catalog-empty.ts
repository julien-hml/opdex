import type { Database } from "../../db"
import { cards } from "../../db/schema"

// True on a fresh install, before the first card import.
export const isCatalogEmpty = async (db: Database) =>
  (await db.select({ id: cards.id }).from(cards).limit(1)).length === 0
