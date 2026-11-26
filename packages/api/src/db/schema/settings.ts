import { pgTable, uuid } from "drizzle-orm/pg-core"
import { timestamps } from "../utils"
import { users } from "./auth"
import { cardLanguage } from "./cards"

// Per-user settings, one row per user once one is changed. Kept out of
// Better Auth's `users` table.
export const userSettings = pgTable("user_settings", {
  userId: uuid()
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  // The card language lists open on; null follows the interface language.
  cardLanguage: cardLanguage(),
  ...timestamps,
})
