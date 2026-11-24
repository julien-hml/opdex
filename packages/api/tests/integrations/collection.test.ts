import { eq } from "drizzle-orm"
import { beforeEach, describe, expect, it } from "vitest"
import { cardPrints } from "../../src/db/schema"
import { getCollectionSummary } from "../../src/lib/collection/get-collection-summary"
import {
  getPrintQuantities,
  getQuantities,
} from "../../src/lib/collection/get-quantities"
import { listCollectionCards } from "../../src/lib/collection/list-collection-cards"
import {
  isPrintReleasedIn,
  setQuantity,
} from "../../src/lib/collection/set-quantity"
import { signIn } from "../helpers/auth"
import { seedFixtureCatalog } from "../helpers/catalog"
import { db, useTestDb } from "../helpers/db"

const printIdOf = async (officialId: string) => {
  const [print] = await db
    .select()
    .from(cardPrints)
    .where(eq(cardPrints.officialId, officialId))

  return print.id
}

let userId = ""

useTestDb()

beforeEach(async () => {
  await seedFixtureCatalog(db)
  userId = (await signIn(db)).user.id
})

describe("setQuantity", () => {
  it("adds, updates and removes copies per language", async () => {
    const printId = await printIdOf("OP09-001")

    await setQuantity(db, { userId, printId, language: "fr", quantity: 1 })
    await setQuantity(db, { userId, printId, language: "fr", quantity: 3 })
    await setQuantity(db, { userId, printId, language: "jp", quantity: 1 })

    expect(await getPrintQuantities(db, { userId, printId })).toEqual({
      fr: 3,
      jp: 1,
    })

    await setQuantity(db, { userId, printId, language: "fr", quantity: 0 })

    expect(await getPrintQuantities(db, { userId, printId })).toEqual({ jp: 1 })
  })

  it("keeps collections separate between users", async () => {
    const printId = await printIdOf("OP09-001")
    const other = (await signIn(db)).user.id

    await setQuantity(db, { userId, printId, language: "en", quantity: 2 })

    expect(await getQuantities(db, { userId: other, language: "en" })).toEqual(
      {},
    )
  })
})

describe("isPrintReleasedIn", () => {
  it("knows which languages a print exists in", async () => {
    const op01 = await printIdOf("OP01-001")

    expect(await isPrintReleasedIn(db, { printId: op01, language: "jp" })).toBe(
      true,
    )
    expect(await isPrintReleasedIn(db, { printId: op01, language: "fr" })).toBe(
      false,
    )
  })
})

describe("collection views", () => {
  beforeEach(async () => {
    const add = async (officialId: string, quantity: number) =>
      setQuantity(db, {
        userId,
        printId: await printIdOf(officialId),
        language: "en",
        quantity,
      })

    await add("OP09-001", 1)
    await add("OP09-002", 3)
    await add("ST01-001", 2)
  })

  it("summarizes completion per set and duplicates", async () => {
    const summary = await getCollectionSummary(db, { userId, language: "en" })
    const op09 = summary.sets.find((set) => set.code === "OP-09")

    expect(summary).toMatchObject({ unique: 3, copies: 6, duplicates: 2 })
    expect(op09).toMatchObject({ owned: 2, copies: 4, total: 32 })
    expect(summary.sets.find((set) => set.code === "OP-01")?.owned).toBe(0)
  })

  it("lists owned cards with quantities, or only duplicates", async () => {
    const all = await listCollectionCards(db, { userId, language: "en" })
    const duplicates = await listCollectionCards(db, {
      userId,
      language: "en",
      duplicatesOnly: true,
    })

    expect(all.map((c) => [c.officialId, c.quantity])).toEqual([
      ["OP09-001", 1],
      ["OP09-002", 3],
      ["ST01-001", 2],
    ])
    expect(duplicates.map((c) => c.officialId)).toEqual([
      "OP09-002",
      "ST01-001",
    ])
  })

  it("does not mix languages", async () => {
    expect(await listCollectionCards(db, { userId, language: "fr" })).toEqual(
      [],
    )
  })
})
