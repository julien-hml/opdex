import { beforeEach, describe, expect, it, vi } from "vitest"
import { createDatabase } from "../../src/db"
import { syncPrices } from "../../src/lib/prices/sync-prices"
import { syncCardmarketPrices } from "../../src/scheduled"
import { testEnv } from "./helpers/app"

vi.mock("../../src/lib/prices/sync-prices", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  syncPrices: vi.fn(),
}))
vi.mock("../../src/db", () => ({
  createDatabase: vi.fn(() => ({ db: {}, close: vi.fn() })),
}))

describe("syncCardmarketPrices (cron)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("syncs prices with a dedicated client and closes it", async () => {
    vi.mocked(syncPrices).mockResolvedValue({
      prints: 10,
      priced: 7,
      pricedAt: new Date(),
    })

    await expect(syncCardmarketPrices(testEnv)).resolves.toMatchObject({
      priced: 7,
    })

    const client = vi.mocked(createDatabase).mock.results[0]?.value as {
      close: () => void
    }

    expect(createDatabase).toHaveBeenCalledWith(testEnv.DATABASE_URL)
    expect(client.close).toHaveBeenCalledOnce()
  })

  it("closes the client even when Cardmarket fails", async () => {
    vi.mocked(syncPrices).mockRejectedValue(new Error("Cardmarket down"))

    await expect(syncCardmarketPrices(testEnv)).rejects.toThrow(
      "Cardmarket down",
    )

    const client = vi.mocked(createDatabase).mock.results[0]?.value as {
      close: () => void
    }

    expect(client.close).toHaveBeenCalledOnce()
  })
})
