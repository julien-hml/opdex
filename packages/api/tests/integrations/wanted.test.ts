import { eq } from "drizzle-orm"
import { beforeEach, describe, expect, it } from "vitest"
import { cardPrints } from "../../src/db/schema"
import { getCollectionSummary } from "../../src/lib/collection/get-collection-summary"
import { listCollectionCards } from "../../src/lib/collection/list-collection-cards"
import { setQuantity } from "../../src/lib/collection/set-quantity"
import { getWantedPrintIds, setWanted } from "../../src/lib/collection/wanted"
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

describe("wanted cards", () => {
  it("toggles prints per language, idempotently", async () => {
    const printId = await printIdOf("OP09-001")

    await setWanted(db, { userId, printId, language: "en", wanted: true })
    await setWanted(db, { userId, printId, language: "en", wanted: true })
    await setWanted(db, { userId, printId, language: "fr", wanted: true })

    expect(await getWantedPrintIds(db, { userId, language: "en" })).toEqual([
      printId,
    ])

    await setWanted(db, { userId, printId, language: "en", wanted: false })

    expect(await getWantedPrintIds(db, { userId, language: "en" })).toEqual([])
    expect(await getWantedPrintIds(db, { userId, language: "fr" })).toEqual([
      printId,
    ])
  })

  it("lists wanted cards with their set and the copies owned", async () => {
    const want = async (officialId: string) =>
      setWanted(db, {
        userId,
        printId: await printIdOf(officialId),
        language: "en",
        wanted: true,
      })

    await want("ST01-001")
    await want("OP09-002")
    await want("OP09-001")
    await setQuantity(db, {
      userId,
      printId: await printIdOf("OP09-002"),
      language: "en",
      quantity: 1,
    })

    const wanted = await listCollectionCards(db, {
      userId,
      language: "en",
      view: "wanted",
    })
    const summary = await getCollectionSummary(db, { userId, language: "en" })

    // Boosters before starter decks, collector order inside a set.
    expect(wanted.map((c) => [c.setCode, c.officialId, c.quantity])).toEqual([
      ["OP-09", "OP09-001", 0],
      ["OP-09", "OP09-002", 1],
      ["ST-01", "ST01-001", 0],
    ])
    expect(summary.wanted).toBe(3)
  })
})
