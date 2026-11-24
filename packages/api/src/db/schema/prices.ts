import { relations } from "drizzle-orm"
import { integer, pgTable, timestamp, uuid } from "drizzle-orm/pg-core"
import { cardPrints } from "./cards"

// Latest Cardmarket price guide of a print, in euro cents. Cardmarket prices a
// Product across every language, so this applies to en / jp / fr copies alike.
export const cardPrices = pgTable("card_prices", {
  printId: uuid()
    .primaryKey()
    .references(() => cardPrints.id, { onDelete: "cascade" }),
  cardmarketProductId: integer().notNull(),
  low: integer(),
  trend: integer(),
  avg1: integer(),
  avg7: integer(),
  avg30: integer(),
  // When Cardmarket generated the price guide.
  pricedAt: timestamp().notNull(),
  updatedAt: timestamp()
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
})

export const cardPricesRelations = relations(cardPrices, ({ one }) => ({
  print: one(cardPrints, {
    fields: [cardPrices.printId],
    references: [cardPrints.id],
  }),
}))
