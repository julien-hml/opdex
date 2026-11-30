import { beforeEach, describe, expect, it, vi } from "vitest"
import type { Database } from "../../src/db"
import { runCatalogRefresh } from "../../src/lib/admin/run-catalog-refresh"
import { importCardCatalog } from "../../src/lib/import/import-card-catalog"
import { syncPrices } from "../../src/lib/prices/sync-prices"

vi.mock("../../src/lib/import/import-card-catalog")
vi.mock("../../src/lib/prices/sync-prices", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  syncPrices: vi.fn(),
}))

const db = {} as Database
const cards = { sets: 1, cards: 2, prints: 3, localizations: 4 }
const prices = {
  history: 1,
  prints: 3,
  priced: 2,
  pricedAt: "2026-11-30T00:00:00.000Z",
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(importCardCatalog).mockResolvedValue(cards)
  vi.mocked(syncPrices).mockResolvedValue({
    ...prices,
    pricedAt: new Date(prices.pricedAt),
  })
})

describe("runCatalogRefresh", () => {
  it("imports the cards, then syncs prices", async () => {
    expect(await runCatalogRefresh(db, "all")).toEqual({ cards, prices })
    expect(
      vi.mocked(importCardCatalog).mock.invocationCallOrder[0],
    ).toBeLessThan(vi.mocked(syncPrices).mock.invocationCallOrder[0] ?? 0)
  })

  it("still syncs prices when the card import fails", async () => {
    vi.mocked(importCardCatalog).mockRejectedValue(new Error("GitHub down"))

    expect(await runCatalogRefresh(db, "all")).toEqual({ cards: null, prices })
  })

  it("only imports the cards", async () => {
    expect(await runCatalogRefresh(db, "cards")).toEqual({
      cards,
      prices: null,
    })
    expect(syncPrices).not.toHaveBeenCalled()
  })

  it("fails a cards-only refresh whose import fails", async () => {
    vi.mocked(importCardCatalog).mockRejectedValue(new Error("GitHub down"))

    await expect(runCatalogRefresh(db, "cards")).rejects.toThrow("GitHub down")
  })

  it("only syncs the prices", async () => {
    expect(await runCatalogRefresh(db, "prices")).toEqual({
      cards: null,
      prices,
    })
    expect(importCardCatalog).not.toHaveBeenCalled()
  })
})
