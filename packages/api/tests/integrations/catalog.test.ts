import { describe, expect, it } from "vitest"
import { cardPrints } from "../../src/db/schema"
import { listSetCards } from "../../src/lib/sets/list-set-cards"
import { getSetByCode, listSets } from "../../src/lib/sets/list-sets"
import { seedFixtureCatalog } from "../helpers/catalog"
import { db, useTestDb } from "../helpers/db"

describe("card catalog", () => {
  useTestDb()

  it("imports the fixture in the three languages", async () => {
    const counts = await seedFixtureCatalog(db)

    expect(counts).toMatchObject({ sets: 4 })
    expect(counts.localizations).toBeGreaterThan(counts.prints)
  })

  it("is idempotent and keeps print ids stable", async () => {
    await seedFixtureCatalog(db)
    const before = await db.select().from(cardPrints)

    await seedFixtureCatalog(db)
    const after = await db.select().from(cardPrints)

    expect(after.map((p) => p.id).sort()).toEqual(
      before.map((p) => p.id).sort(),
    )
  })

  it("lists sets, boosters first, with names and counts per language", async () => {
    await seedFixtureCatalog(db)

    const sets = await listSets(db)
    const op09 = sets.find((set) => set.code === "OP-09")

    expect(sets.map((set) => set.code)).toEqual([
      "OP-01",
      "OP-09",
      "EB-01",
      "ST-01",
    ])
    expect(op09?.names).toMatchObject({
      en: "EMPERORS IN THE NEW WORLD",
      fr: "LES NOUVEAUX EMPEREURS",
    })
    expect(op09?.cardCounts).toEqual({ en: 32, jp: 32, fr: 32 })
  })

  it("lists the cards of a set in one language", async () => {
    await seedFixtureCatalog(db)
    const set = await getSetByCode(db, "OP-09")

    const french = await listSetCards(db, { setId: set!.id, language: "fr" })

    expect(french).toHaveLength(32)
    expect(french.find((c) => c.officialId === "OP09-001")).toMatchObject({
      language: "fr",
      category: "Leader",
    })
  })

  it("returns no card for a language the set was not released in", async () => {
    await seedFixtureCatalog(db)
    const set = await getSetByCode(db, "OP-01")

    expect(await listSetCards(db, { setId: set!.id, language: "fr" })).toEqual(
      [],
    )
  })
})
