import { beforeEach, describe, expect, it, vi } from "vitest"
import { createApp } from "../../src/app"
import {
  getUserSettings,
  updateUserSettings,
} from "../../src/lib/settings/user-settings"
import { buildAuthUser, testDatabase, testEnv } from "./helpers/app"
import { fakeAuth, signInAs } from "./helpers/auth"

vi.mock("../../src/auth", async () => {
  const helpers = await import("./helpers/auth")

  return { createAuth: () => helpers.fakeAuth }
})
vi.mock("../../src/lib/settings/user-settings")

const app = createApp({ database: testDatabase })

describe("GET /api/me", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns the signed-in user with their settings", async () => {
    const user = buildAuthUser()

    signInAs(user)
    vi.mocked(getUserSettings).mockResolvedValue({
      cardLanguage: "jp",
      autoAddScans: true,
    })

    const response = await app.request("/api/me", {}, testEnv)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      result: {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        isAdmin: false,
        settings: { cardLanguage: "jp", autoAddScans: true },
      },
      meta: {},
    })
  })

  it("flags admins", async () => {
    signInAs(buildAuthUser({ role: "user,admin" }))
    vi.mocked(getUserSettings).mockResolvedValue({
      cardLanguage: null,
      autoAddScans: true,
    })

    const response = await app.request("/api/me", {}, testEnv)

    expect(await response.json()).toMatchObject({ result: { isAdmin: true } })
  })

  it("returns null for visitors", async () => {
    signInAs(null)

    const response = await app.request("/api/me", {}, testEnv)

    expect(await response.json()).toEqual({ result: null, meta: {} })
  })
})

describe("PUT /api/me/settings", () => {
  const put = (body: unknown) =>
    app.request(
      "/api/me/settings",
      {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      },
      testEnv,
    )

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("saves the preferred card language of the signed-in user", async () => {
    const user = buildAuthUser()

    signInAs(user)
    vi.mocked(updateUserSettings).mockResolvedValue({
      cardLanguage: "fr",
      autoAddScans: true,
    })

    const response = await put({ cardLanguage: "fr" })

    expect(response.status).toBe(200)
    expect(updateUserSettings).toHaveBeenCalledWith(testDatabase, {
      userId: user.id,
      cardLanguage: "fr",
    })
    expect(await response.json()).toEqual({
      result: { cardLanguage: "fr", autoAddScans: true },
      meta: {},
    })
  })

  it("accepts null to follow the interface language", async () => {
    signInAs(buildAuthUser())
    vi.mocked(updateUserSettings).mockResolvedValue({
      cardLanguage: null,
      autoAddScans: true,
    })

    const response = await put({ cardLanguage: null })

    expect(response.status).toBe(200)
  })

  it("turns automatic adds of scanned cards off, alone", async () => {
    const user = buildAuthUser()

    signInAs(user)
    vi.mocked(updateUserSettings).mockResolvedValue({
      cardLanguage: null,
      autoAddScans: false,
    })

    const response = await put({ autoAddScans: false })

    expect(response.status).toBe(200)
    expect(updateUserSettings).toHaveBeenCalledWith(testDatabase, {
      userId: user.id,
      autoAddScans: false,
    })
  })

  it("rejects a body without settings", async () => {
    signInAs(buildAuthUser())

    expect((await put({})).status).toBe(400)
  })

  it("rejects an unknown language", async () => {
    signInAs(buildAuthUser())

    const response = await put({ cardLanguage: "de" })

    expect(response.status).toBe(400)
    expect(updateUserSettings).not.toHaveBeenCalled()
  })

  it("requires a signed-in user", async () => {
    signInAs(null)

    const response = await put({ cardLanguage: "fr" })

    expect(response.status).toBe(401)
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
