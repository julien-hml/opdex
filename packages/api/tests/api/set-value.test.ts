import { beforeEach, describe, expect, it, vi } from "vitest"
import { createApp } from "../../src/app"
import { getSetValue } from "../../src/lib/collection/get-set-value"
import { buildAuthUser, testDatabase, testEnv } from "./helpers/app"
import { signInAs } from "./helpers/auth"

vi.mock("../../src/auth", async () => {
  const helpers = await import("./helpers/auth")

  return { createAuth: () => helpers.fakeAuth }
})
vi.mock("../../src/lib/collection/get-set-value")

const app = createApp({ database: testDatabase })

const get = (query: string) =>
  app.request(`/api/collection/value?${query}`, {}, testEnv)

describe("GET /api/collection/value", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("values the user's copies of one set and language", async () => {
    const user = buildAuthUser()

    signInAs(user)
    vi.mocked(getSetValue).mockResolvedValue(3602)

    const response = await get("lang=fr&set=OP-09")

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ result: 3602, meta: {} })
    expect(getSetValue).toHaveBeenCalledWith(testDatabase, {
      userId: user.id,
      language: "fr",
      setCode: "OP-09",
    })
  })

  it("requires a set", async () => {
    signInAs(buildAuthUser())

    expect((await get("lang=fr")).status).toBe(400)
    expect(getSetValue).not.toHaveBeenCalled()
  })

  it("requires a signed-in user", async () => {
    signInAs(null)

    expect((await get("lang=fr&set=OP-09")).status).toBe(401)
  })
})
