import { beforeEach, describe, expect, it, vi } from "vitest"
import { createApp } from "../../src/app"
import { startCatalogRefresh } from "../../src/lib/admin/start-catalog-refresh"
import { syncPrices } from "../../src/lib/prices/sync-prices"
import { buildAuthUser, testDatabase, testEnv } from "./helpers/app"
import { signInAs } from "./helpers/auth"

vi.mock("../../src/auth", async () => {
  const helpers = await import("./helpers/auth")

  return { createAuth: () => helpers.fakeAuth }
})
vi.mock("../../src/lib/admin/start-catalog-refresh")
vi.mock("../../src/lib/prices/sync-prices", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  syncPrices: vi.fn(),
}))

const app = createApp({ database: testDatabase })

describe("POST /api/admin/prints/:printId/prices", () => {
  const printId = "0c8f6a52-3c1a-4c55-9c84-6a3e5f0d2b11"
  const pricedAt = new Date("2026-11-28T04:00:00Z")
  const synced = { history: 2, prints: 1, priced: 2, pricedAt }
  const refreshPrint = (id = printId) =>
    app.request(`/api/admin/prints/${id}/prices`, { method: "POST" }, testEnv)

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(syncPrices).mockResolvedValue(synced)
  })

  it("syncs the prices of this print only, for admins", async () => {
    signInAs(buildAuthUser({ role: "admin" }))

    const response = await refreshPrint()

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      result: { ...synced, pricedAt: pricedAt.toISOString() },
      meta: {},
    })
    expect(syncPrices).toHaveBeenCalledWith(
      testDatabase,
      expect.any(Function),
      {
        printIds: [printId],
      },
    )
    // Prices only: no catalog refresh (card import) is started.
    expect(startCatalogRefresh).not.toHaveBeenCalled()
  })

  it("rejects an invalid print id", async () => {
    signInAs(buildAuthUser({ role: "admin" }))

    expect((await refreshPrint("nope")).status).toBe(400)
    expect(syncPrices).not.toHaveBeenCalled()
  })

  it("is forbidden to users who are not admins", async () => {
    signInAs(buildAuthUser({ role: "user" }))

    expect((await refreshPrint()).status).toBe(403)
    expect(syncPrices).not.toHaveBeenCalled()
  })
})
