import { beforeEach, describe, expect, it, vi } from "vitest"
import { createDatabase } from "../../src/db"
import { recordCatalogRefresh } from "../../src/lib/admin/record-catalog-refresh"
import { startCatalogRefresh } from "../../src/lib/admin/start-catalog-refresh"
import { runDailyRefresh } from "../../src/scheduled"
import { testEnv } from "./helpers/app"

vi.mock("../../src/lib/admin/record-catalog-refresh")
vi.mock("../../src/lib/admin/start-catalog-refresh")
vi.mock("../../src/db", () => ({
  createDatabase: vi.fn(() => ({ db: {}, close: vi.fn() })),
}))

const client = () =>
  vi.mocked(createDatabase).mock.results[0]?.value as {
    db: object
    close: () => void
  }

const result = {
  cards: null,
  prices: {
    history: 7,
    prints: 10,
    priced: 7,
    pricedAt: "2026-11-30T00:00:00.000Z",
  },
}

describe("runDailyRefresh (cron)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(startCatalogRefresh).mockResolvedValue({
      id: "refresh-1",
      status: "running",
      scope: "prices",
      startedBy: null,
      startedAt: new Date(),
      finishedAt: null,
      result: null,
      error: null,
    })
    vi.mocked(recordCatalogRefresh).mockResolvedValue(result)
  })

  it("records a prices-only refresh started by no one, with one client", async () => {
    await expect(runDailyRefresh(testEnv)).resolves.toEqual(result)

    expect(createDatabase).toHaveBeenCalledExactlyOnceWith(testEnv.DATABASE_URL)
    expect(startCatalogRefresh).toHaveBeenCalledWith(client().db, {
      startedBy: null,
      scope: "prices",
    })
    expect(recordCatalogRefresh).toHaveBeenCalledWith(
      client().db,
      expect.objectContaining({ id: "refresh-1", scope: "prices" }),
    )
    expect(client().close).toHaveBeenCalledOnce()
  })

  it("skips while an admin refresh runs", async () => {
    vi.mocked(startCatalogRefresh).mockResolvedValue(null)

    await expect(runDailyRefresh(testEnv)).resolves.toBeNull()

    expect(recordCatalogRefresh).not.toHaveBeenCalled()
    expect(client().close).toHaveBeenCalledOnce()
  })

  it("closes the client even when the refresh fails", async () => {
    vi.mocked(recordCatalogRefresh).mockRejectedValue(
      new Error("Cardmarket down"),
    )

    await expect(runDailyRefresh(testEnv)).rejects.toThrow("Cardmarket down")

    expect(client().close).toHaveBeenCalledOnce()
  })
})
