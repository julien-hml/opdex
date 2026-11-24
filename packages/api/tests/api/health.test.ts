import { beforeEach, describe, expect, it, vi } from "vitest"
import { createApp } from "../../src/app"
import { checkDatabase } from "../../src/lib/health/check-database"
import { testDatabase, testEnv } from "./helpers/app"

vi.mock("../../src/lib/health/check-database")

const app = createApp({ database: testDatabase })

describe("GET /api/health", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("is ok when the database answers", async () => {
    vi.mocked(checkDatabase).mockResolvedValue(true)

    const response = await app.request("/api/health", {}, testEnv)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      result: { status: "ok" },
      meta: {},
    })
  })

  it("returns 503 when the database is unreachable", async () => {
    vi.mocked(checkDatabase).mockResolvedValue(false)

    const response = await app.request("/api/health", {}, testEnv)

    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({
      error: "Database unreachable",
      key: "SERVICE_UNAVAILABLE",
    })
  })
})

describe("unknown routes", () => {
  it("returns a JSON 404", async () => {
    const response = await app.request("/api/nope", {}, testEnv)

    expect(response.status).toBe(404)
    expect(await response.json()).toMatchObject({ key: "NOT_FOUND" })
  })
})
