import { beforeEach, describe, expect, it, vi } from "vitest"
import { createApp } from "../../src/app"
import { getCatalogRefresh } from "../../src/lib/admin/get-catalog-refresh"
import { recordCatalogRefresh } from "../../src/lib/admin/record-catalog-refresh"
import { startCatalogRefresh } from "../../src/lib/admin/start-catalog-refresh"
import { syncPrices } from "../../src/lib/prices/sync-prices"
import { buildAuthUser, testDatabase, testEnv } from "./helpers/app"
import { signInAs } from "./helpers/auth"

vi.mock("../../src/auth", async () => {
  const helpers = await import("./helpers/auth")

  return { createAuth: () => helpers.fakeAuth }
})
vi.mock("../../src/lib/admin/get-catalog-refresh")
vi.mock("../../src/lib/admin/record-catalog-refresh")
vi.mock("../../src/lib/admin/start-catalog-refresh")
vi.mock("../../src/lib/prices/sync-prices", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  syncPrices: vi.fn(),
}))

const app = createApp({ database: testDatabase })
const start = (body: object = {}) =>
  app.request(
    "/api/admin/refresh",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    },
    testEnv,
  )
const status = () => app.request("/api/admin/refresh", {}, testEnv)

const running = {
  id: "5b0e3c2e-8d3f-4a8e-9a35-6f1c1d1a2b3c",
  status: "running" as const,
  scope: "all" as const,
  startedBy: null,
  startedAt: new Date("2026-11-30T12:00:00Z"),
  finishedAt: null,
  result: null,
  error: null,
}
const runningJson = { ...running, startedAt: running.startedAt.toISOString() }

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(startCatalogRefresh).mockResolvedValue(running)
  vi.mocked(getCatalogRefresh).mockResolvedValue(running)
  vi.mocked(recordCatalogRefresh).mockResolvedValue({
    cards: null,
    prices: { prints: 1, priced: 1, pricedAt: "2026-11-30T00:00:00.000Z" },
  })
})

describe("POST /api/admin/refresh", () => {
  it("starts a refresh and runs it in the background, for admins", async () => {
    const admin = buildAuthUser({ role: "admin" })

    signInAs(admin)

    const response = await start()

    expect(response.status).toBe(202)
    expect(await response.json()).toEqual({ result: runningJson, meta: {} })
    expect(startCatalogRefresh).toHaveBeenCalledWith(testDatabase, {
      startedBy: admin.id,
      scope: "all",
    })
    await vi.waitFor(() => {
      expect(recordCatalogRefresh).toHaveBeenCalledWith(testDatabase, running)
    })
  })

  it("refreshes only the cards or only the prices", async () => {
    signInAs(buildAuthUser({ role: "admin" }))

    await start({ scope: "prices" })
    await start({ scope: "cards" })

    expect(
      vi.mocked(startCatalogRefresh).mock.calls.map(([, { scope }]) => scope),
    ).toEqual(["prices", "cards"])
  })

  it("rejects an unknown scope", async () => {
    signInAs(buildAuthUser({ role: "admin" }))

    expect((await start({ scope: "sets" })).status).toBe(400)
    expect(startCatalogRefresh).not.toHaveBeenCalled()
  })

  it("refuses a second refresh while one runs", async () => {
    signInAs(buildAuthUser({ role: "admin" }))
    vi.mocked(startCatalogRefresh).mockResolvedValue(null)

    const response = await start()

    expect(response.status).toBe(409)
    expect(recordCatalogRefresh).not.toHaveBeenCalled()
  })

  it("is forbidden to signed-in users who are not admins", async () => {
    signInAs(buildAuthUser({ role: "user" }))

    const response = await start()

    expect(response.status).toBe(403)
    expect(startCatalogRefresh).not.toHaveBeenCalled()
  })

  it("requires a session", async () => {
    signInAs(null)

    const response = await start()

    expect(response.status).toBe(401)
    expect(startCatalogRefresh).not.toHaveBeenCalled()
  })
})

describe("GET /api/admin/refresh", () => {
  it("returns the latest refresh to admins", async () => {
    signInAs(buildAuthUser({ role: "admin" }))

    const response = await status()

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ result: runningJson, meta: {} })
  })

  it("is forbidden to users who are not admins", async () => {
    signInAs(buildAuthUser({ role: "user" }))

    expect((await status()).status).toBe(403)
    expect(getCatalogRefresh).not.toHaveBeenCalled()
  })
})

describe("POST /api/admin/prints/:printId/prices", () => {
  const printId = "0c8f6a52-3c1a-4c55-9c84-6a3e5f0d2b11"
  const pricedAt = new Date("2026-11-28T04:00:00Z")
  const refreshPrint = (id = printId) =>
    app.request(`/api/admin/prints/${id}/prices`, { method: "POST" }, testEnv)

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(syncPrices).mockResolvedValue({ prints: 1, priced: 2, pricedAt })
  })

  it("syncs the prices of this print only, for admins", async () => {
    signInAs(buildAuthUser({ role: "admin" }))

    const response = await refreshPrint()

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      result: { prints: 1, priced: 2, pricedAt: pricedAt.toISOString() },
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
