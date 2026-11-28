import { beforeEach, describe, expect, it, vi } from "vitest"
import { createDatabase } from "../../src/db"
import { loadPacks } from "../../src/lib/import/load-packs"
import { persistCatalog } from "../../src/lib/import/persist-catalog"
import { syncPrices } from "../../src/lib/prices/sync-prices"
import { runDailyRefresh } from "../../src/scheduled"
import { testEnv } from "./helpers/app"

vi.mock("../../src/lib/prices/sync-prices", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  syncPrices: vi.fn(),
}))
vi.mock("../../src/lib/import/load-packs", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  loadPacks: vi.fn(),
}))
vi.mock("../../src/lib/import/persist-catalog", () => ({
  persistCatalog: vi.fn(),
}))
vi.mock("../../src/db", () => ({
  createDatabase: vi.fn(() => ({ db: {}, close: vi.fn() })),
}))

const client = () =>
  vi.mocked(createDatabase).mock.results[0]?.value as {
    db: object
    close: () => void
  }

describe("runDailyRefresh (cron)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(loadPacks).mockResolvedValue([])
    vi.mocked(syncPrices).mockResolvedValue({
      prints: 10,
      priced: 7,
      pricedAt: new Date(),
    })
  })

  it("imports the card catalog, then syncs prices, with one client", async () => {
    await expect(runDailyRefresh(testEnv)).resolves.toMatchObject({
      priced: 7,
    })

    expect(createDatabase).toHaveBeenCalledOnce()
    expect(createDatabase).toHaveBeenCalledWith(testEnv.DATABASE_URL)
    expect(persistCatalog).toHaveBeenCalledWith(client().db, expect.anything())
    expect(vi.mocked(persistCatalog).mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(syncPrices).mock.invocationCallOrder[0] ?? 0,
    )
    expect(client().close).toHaveBeenCalledOnce()
  })

  it("still syncs prices when the card import fails", async () => {
    vi.mocked(loadPacks).mockRejectedValue(new Error("GitHub down"))

    await expect(runDailyRefresh(testEnv)).resolves.toMatchObject({
      priced: 7,
    })

    expect(persistCatalog).not.toHaveBeenCalled()
    expect(client().close).toHaveBeenCalledOnce()
  })

  it("closes the client even when Cardmarket fails", async () => {
    vi.mocked(syncPrices).mockRejectedValue(new Error("Cardmarket down"))

    await expect(runDailyRefresh(testEnv)).rejects.toThrow("Cardmarket down")

    expect(client().close).toHaveBeenCalledOnce()
  })
})
