import { relations } from "drizzle-orm"
import {
  date,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"
import type { PriceMarket } from "../../lib/prices/markets"
import { cardPrints } from "./cards"

// Latest Cardmarket price guide of a print, in euro cents, per market:
// "jp" for Japanese copies, "en" for English and French ones (Cardmarket sells
// Both in the English expansion).
export const cardPrices = pgTable(
  "card_prices",
  {
    printId: uuid()
      .notNull()
      .references(() => cardPrints.id, { onDelete: "cascade" }),
    market: text().$type<PriceMarket>().notNull(),
    cardmarketProductId: integer().notNull(),
    // The product's page after "/{locale}/OnePiece/" (see cardmarketPaths).
    cardmarketPath: text(),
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
  },
  (table) => [primaryKey({ columns: [table.printId, table.market] })],
)

// The trend history of a print per market, for the price chart: one row per
// Cardmarket price guide day whose trend changed (an unchanged day adds no
// Row; the chart carries the last price forward).
export const cardPriceHistory = pgTable(
  "card_price_history",
  {
    printId: uuid()
      .notNull()
      .references(() => cardPrints.id, { onDelete: "cascade" }),
    market: text().$type<PriceMarket>().notNull(),
    // The day of the Cardmarket price guide ("2026-11-29").
    pricedOn: date({ mode: "string" }).notNull(),
    // Euro cents.
    trend: integer().notNull(),
    low: integer(),
  },
  (table) => [
    primaryKey({ columns: [table.printId, table.market, table.pricedOn] }),
  ],
)

export const cardPricesRelations = relations(cardPrices, ({ one }) => ({
  print: one(cardPrints, {
    fields: [cardPrices.printId],
    references: [cardPrints.id],
  }),
}))
