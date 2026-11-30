import { beforeEach, describe, expect, it, vi } from "vitest"
import { catalogRefreshes } from "../../src/db/schema"
import { getCatalogRefresh } from "../../src/lib/admin/get-catalog-refresh"
import { recordCatalogRefresh } from "../../src/lib/admin/record-catalog-refresh"
import { runCatalogRefresh } from "../../src/lib/admin/run-catalog-refresh"
import { startCatalogRefresh } from "../../src/lib/admin/start-catalog-refresh"
import { db, useTestDb } from "../helpers/db"

vi.mock("../../src/lib/admin/run-catalog-refresh")

const result = {
  cards: { sets: 1, cards: 2, prints: 3, localizations: 4 },
  prices: {
    history: 2,
    prints: 3,
    priced: 2,
    pricedAt: "2026-11-30T00:00:00.000Z",
  },
}

const start = () => startCatalogRefresh(db, { startedBy: null, scope: "all" })

useTestDb()

beforeEach(() => {
  vi.mocked(runCatalogRefresh).mockResolvedValue(result)
})

describe("catalog refreshes", () => {
  it("has no refresh before the first one", async () => {
    expect(await getCatalogRefresh(db)).toBeNull()
  })

  it("runs one refresh at a time", async () => {
    const refresh = await start()

    expect(refresh).toMatchObject({ status: "running", finishedAt: null })
    expect(await start()).toBeNull()
    expect(await getCatalogRefresh(db)).toMatchObject({
      id: refresh?.id,
      status: "running",
    })

    await recordCatalogRefresh(db, refresh!)

    const finished = await getCatalogRefresh(db)

    expect(finished).toMatchObject({ status: "succeeded", result })
    expect(finished?.finishedAt).toBeInstanceOf(Date)
    expect(await start()).not.toBeNull()
  })

  it("records a failure, then lets the next refresh start", async () => {
    vi.mocked(runCatalogRefresh).mockRejectedValue(new Error("Cardmarket down"))
    const refresh = await start()

    await expect(recordCatalogRefresh(db, refresh!)).rejects.toThrow(
      "Cardmarket down",
    )

    expect(await getCatalogRefresh(db)).toMatchObject({
      status: "failed",
      error: "Error: Cardmarket down",
    })
    expect(await start()).not.toBeNull()
  })

  it("times out a refresh whose Worker was stopped", async () => {
    await db.insert(catalogRefreshes).values({
      status: "running",
      startedAt: new Date(Date.now() - 10 * 60 * 1000),
    })

    expect(await getCatalogRefresh(db)).toMatchObject({
      status: "failed",
      error: "Timed out",
    })
    expect(await start()).toMatchObject({ status: "running" })
  })
})
