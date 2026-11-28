import { beforeEach, describe, expect, it, vi } from "vitest"
import { createApp } from "../../src/app"
import { importCardCatalog } from "../../src/lib/import/import-card-catalog"
import { syncPrices } from "../../src/lib/prices/sync-prices"
import { buildAuthUser, testDatabase, testEnv } from "./helpers/app"
import { signInAs } from "./helpers/auth"

vi.mock("../../src/auth", async () => {
  const helpers = await import("./helpers/auth")

  return { createAuth: () => helpers.fakeAuth }
})
vi.mock("../../src/lib/import/import-card-catalog")
vi.mock("../../src/lib/prices/sync-prices", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  syncPrices: vi.fn(),
}))

const app = createApp({ database: testDatabase })
const refresh = () =>
  app.request("/api/admin/refresh", { method: "POST" }, testEnv)

const counts = { sets: 64, cards: 3016, prints: 5660, localizations: 13_532 }
const pricedAt = new Date("2026-11-28T04:00:00Z")

describe("POST /api/admin/refresh", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(importCardCatalog).mockResolvedValue(counts)
    vi.mocked(syncPrices).mockResolvedValue({
      prints: 5660,
      priced: 4000,
      pricedAt,
    })
  })

  it("imports the card catalog, then syncs prices, for admins", async () => {
    signInAs(buildAuthUser({ role: "admin" }))

    const response = await refresh()

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      result: {
        cards: counts,
        prices: {
          prints: 5660,
          priced: 4000,
          pricedAt: pricedAt.toISOString(),
        },
      },
      meta: {},
    })
    expect(importCardCatalog).toHaveBeenCalledWith(testDatabase)
    expect(
      vi.mocked(importCardCatalog).mock.invocationCallOrder[0],
    ).toBeLessThan(vi.mocked(syncPrices).mock.invocationCallOrder[0] ?? 0)
  })

  it("is forbidden to signed-in users who are not admins", async () => {
    signInAs(buildAuthUser({ role: "user" }))

    const response = await refresh()

    expect(response.status).toBe(403)
    expect(importCardCatalog).not.toHaveBeenCalled()
    expect(syncPrices).not.toHaveBeenCalled()
  })

  it("requires a session", async () => {
    signInAs(null)

    const response = await refresh()

    expect(response.status).toBe(401)
    expect(importCardCatalog).not.toHaveBeenCalled()
  })
})
