import { relations, sql } from "drizzle-orm"
import {
  check,
  index,
  integer,
  pgTable,
  unique,
  uuid,
} from "drizzle-orm/pg-core"
import { id, timestamps } from "../utils"
import { users } from "./auth"
import { cardLanguage, cardPrints } from "./cards"

// How many copies of a print, in one language, a user owns. A quantity above
// One means duplicates (tradeable).
export const collectionItems = pgTable(
  "collection_items",
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    printId: uuid()
      .notNull()
      .references(() => cardPrints.id, { onDelete: "cascade" }),
    language: cardLanguage().notNull(),
    quantity: integer().notNull(),
    ...timestamps,
  },
  (table) => [
    unique().on(table.userId, table.printId, table.language),
    index().on(table.userId, table.language),
    check("quantity_positive", sql`${table.quantity} > 0`),
  ],
)

export const collectionItemsRelations = relations(
  collectionItems,
  ({ one }) => ({
    user: one(users, {
      fields: [collectionItems.userId],
      references: [users.id],
    }),
    print: one(cardPrints, {
      fields: [collectionItems.printId],
      references: [cardPrints.id],
    }),
  }),
)

// Prints a user is looking for, per language (the "wanted" half of a trade
// List). Independent of the copies owned: a print can be both.
export const wantedItems = pgTable(
  "wanted_items",
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    printId: uuid()
      .notNull()
      .references(() => cardPrints.id, { onDelete: "cascade" }),
    language: cardLanguage().notNull(),
    ...timestamps,
  },
  (table) => [
    unique().on(table.userId, table.printId, table.language),
    index().on(table.userId, table.language),
  ],
)
