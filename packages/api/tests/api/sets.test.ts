import { beforeEach, describe, expect, it, vi } from "vitest"
import { createApp } from "../../src/app"
import { listSetCards } from "../../src/lib/sets/list-set-cards"
import { getSetByCode, listSets } from "../../src/lib/sets/list-sets"
import { testDatabase, testEnv } from "./helpers/app"

vi.mock("../../src/lib/sets/list-sets")
vi.mock("../../src/lib/sets/list-set-cards")

const app = createApp({ database: testDatabase })

const op01 = {
  id: "8a1f0f5e-6c55-4c1e-9f0e-2a0a3b1f6a01",
  key: "101",
  code: "OP-01",
  kind: "booster" as const,
  names: { en: "ROMANCE DAWN" },
  createdAt: new Date(),
  updatedAt: new Date(),
}

describe("sets routes", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("GET /api/sets lists the sets", async () => {
    vi.mocked(listSets).mockResolvedValue([])

    const response = await app.request("/api/sets", {}, testEnv)

    expect(response.status).toBe(200)
    expect(listSets).toHaveBeenCalledWith(testDatabase)
  })

  it("GET /api/sets/:code returns the cards in the requested language", async () => {
    vi.mocked(getSetByCode).mockResolvedValue(op01)
    vi.mocked(listSetCards).mockResolvedValue([])

    const response = await app.request("/api/sets/OP-01?lang=jp", {}, testEnv)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      result: { code: "OP-01", kind: "booster", names: op01.names, cards: [] },
      meta: { language: "jp" },
    })
    expect(listSetCards).toHaveBeenCalledWith(testDatabase, {
      setId: op01.id,
      language: "jp",
    })
  })

  it("defaults to English cards", async () => {
    vi.mocked(getSetByCode).mockResolvedValue(op01)
    vi.mocked(listSetCards).mockResolvedValue([])

    await app.request("/api/sets/OP-01", {}, testEnv)

    expect(listSetCards).toHaveBeenCalledWith(testDatabase, {
      setId: op01.id,
      language: "en",
    })
  })

  it("rejects an unknown card language", async () => {
    const response = await app.request("/api/sets/OP-01?lang=de", {}, testEnv)

    expect(response.status).toBe(400)
  })

  it("returns 404 for an unknown set", async () => {
    vi.mocked(getSetByCode).mockResolvedValue(null)

    const response = await app.request("/api/sets/XX-99", {}, testEnv)

    expect(response.status).toBe(404)
  })
})
