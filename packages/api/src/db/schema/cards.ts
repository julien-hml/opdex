import { relations } from "drizzle-orm"
import {
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  uuid,
} from "drizzle-orm/pg-core"
import { CARD_LANGUAGES, SET_KINDS } from "../../lib/cards/constants"
import { id, timestamps } from "../utils"

export const cardLanguage = pgEnum("card_language", CARD_LANGUAGES)

export const setKind = pgEnum("set_kind", SET_KINDS)

// A product line shared by every language: OP-01, ST-10, EB-02, promos…
export const sets = pgTable("sets", {
  id: id(),
  // Official pack id without its language prefix (569101 / 550101 -> "101").
  key: text().notNull().unique(),
  code: text().notNull(),
  kind: setKind().notNull(),
  ...timestamps,
})

// One row per language the set was released in.
export const setReleases = pgTable(
  "set_releases",
  {
    setId: uuid()
      .notNull()
      .references(() => sets.id, { onDelete: "cascade" }),
    language: cardLanguage().notNull(),
    packId: text().notNull(),
    name: text(),
  },
  (table) => [primaryKey({ columns: [table.setId, table.language] })],
)

// Gameplay identity of a card (OP01-001), the same in every language.
export const cards = pgTable("cards", {
  id: id(),
  code: text().notNull().unique(),
  category: text().notNull(),
  colors: text().array().notNull(),
  attributes: text().array().notNull(),
  cost: integer(),
  power: integer(),
  counter: integer(),
  ...timestamps,
})

// A printing of a card: base, parallels (_p1…) and reprints (_r1…).
export const cardPrints = pgTable(
  "card_prints",
  {
    id: id(),
    officialId: text().notNull().unique(),
    cardId: uuid()
      .notNull()
      .references(() => cards.id, { onDelete: "cascade" }),
    setId: uuid()
      .notNull()
      .references(() => sets.id, { onDelete: "cascade" }),
    // "" for the base print, otherwise the suffix: "p1", "r1"…
    variant: text().notNull(),
    rarity: text().notNull(),
    ...timestamps,
  },
  (table) => [index().on(table.setId), index().on(table.cardId)],
)

// Text and image of a print in one language (only if released in it).
export const cardPrintLocalizations = pgTable(
  "card_print_localizations",
  {
    printId: uuid()
      .notNull()
      .references(() => cardPrints.id, { onDelete: "cascade" }),
    language: cardLanguage().notNull(),
    // The set this language released the print in (JP EB-04 vs EN OP14-EB04).
    setId: uuid()
      .notNull()
      .references(() => sets.id, { onDelete: "cascade" }),
    name: text().notNull(),
    effect: text(),
    trigger: text(),
    types: text().array().notNull(),
    imageUrl: text().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.printId, table.language] }),
    index().on(table.setId, table.language),
    index().on(table.language, table.name),
  ],
)

export const setsRelations = relations(sets, ({ many }) => ({
  releases: many(setReleases),
  prints: many(cardPrints),
}))

export const setReleasesRelations = relations(setReleases, ({ one }) => ({
  set: one(sets, { fields: [setReleases.setId], references: [sets.id] }),
}))

export const cardsRelations = relations(cards, ({ many }) => ({
  prints: many(cardPrints),
}))

export const cardPrintsRelations = relations(cardPrints, ({ one, many }) => ({
  card: one(cards, { fields: [cardPrints.cardId], references: [cards.id] }),
  set: one(sets, { fields: [cardPrints.setId], references: [sets.id] }),
  localizations: many(cardPrintLocalizations),
}))

export const cardPrintLocalizationsRelations = relations(
  cardPrintLocalizations,
  ({ one }) => ({
    print: one(cardPrints, {
      fields: [cardPrintLocalizations.printId],
      references: [cardPrints.id],
    }),
  }),
)
