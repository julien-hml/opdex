import { beforeEach, describe, expect, it, vi } from "vitest"
import { createApp } from "../../src/app"
import { buildAuthUser, testDatabase, testEnv } from "./helpers/app"
import { fakeAuth, signInAs } from "./helpers/auth"

vi.mock("../../src/auth", async () => {
  const helpers = await import("./helpers/auth")

  return { createAuth: () => helpers.fakeAuth }
})

const app = createApp({ database: testDatabase })

describe("GET /api/me", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns the signed-in user", async () => {
    const user = buildAuthUser()

    signInAs(user)

    const response = await app.request("/api/me", {}, testEnv)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      result: {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
      },
      meta: {},
    })
  })

  it("returns null for visitors", async () => {
    signInAs(null)

    const response = await app.request("/api/me", {}, testEnv)

    expect(await response.json()).toEqual({ result: null, meta: {} })
  })
})

describe("/api/auth/*", () => {
  it("delegates to the Better Auth handler", async () => {
    fakeAuth.handler.mockResolvedValue(Response.json({ ok: true }))

    const response = await app.request(
      "/api/auth/sign-in/social",
      { method: "POST", body: JSON.stringify({ provider: "discord" }) },
      testEnv,
    )

    expect(response.status).toBe(200)
    expect(fakeAuth.handler).toHaveBeenCalledOnce()
  })
})
