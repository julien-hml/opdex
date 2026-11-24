import { timestamp, uuid } from "drizzle-orm/pg-core"

export const id = () => uuid().primaryKey().defaultRandom()

export const timestamps = {
  createdAt: timestamp().defaultNow().notNull(),
  updatedAt: timestamp()
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
}
