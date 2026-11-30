import { beforeEach, describe, expect, it, vi } from "vitest"
import { createApp } from "../../src/app"
import type { ClaudeClient } from "../../src/lib/scan/claude"
import { scanCard } from "../../src/lib/scan/scan-card"
import { buildAuthUser, testDatabase, testEnv } from "./helpers/app"
import { signInAs } from "./helpers/auth"

vi.mock("../../src/auth", async () => {
  const helpers = await import("./helpers/auth")

  return { createAuth: () => helpers.fakeAuth }
})
vi.mock("../../src/lib/scan/scan-card")

const claude = {} as ClaudeClient
const app = createApp({ database: testDatabase, claude })

const post = (body: unknown, target = app) =>
  target.request(
    "/api/scan",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    },
    testEnv,
  )

const photo = { image: "cGhvdG8=", mediaType: "image/jpeg" }

describe("POST /api/scan", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("scans the photo for the signed-in user", async () => {
    const user = buildAuthUser()

    signInAs(user)
    vi.mocked(scanCard).mockResolvedValue({ status: "unreadable" })

    const response = await post(photo)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      result: { status: "unreadable" },
      meta: {},
    })
    expect(scanCard).toHaveBeenCalledWith(
      testDatabase,
      { claude, images: testEnv.CARD_IMAGES },
      { userId: user.id, photo: { data: "cGhvdG8=", mediaType: "image/jpeg" } },
    )
  })

  it("rejects a body that is not an image", async () => {
    signInAs(buildAuthUser())

    const script = await post({ image: "<script>", mediaType: "image/jpeg" })
    const html = await post({ ...photo, mediaType: "text/html" })

    expect(script.status).toBe(400)
    expect(html.status).toBe(400)
    expect(scanCard).not.toHaveBeenCalled()
  })

  it("is unavailable without an API key", async () => {
    signInAs(buildAuthUser())

    const response = await post(
      photo,
      createApp({ database: testDatabase, claude: null }),
    )

    expect(response.status).toBe(503)
    expect(scanCard).not.toHaveBeenCalled()
  })

  it("requires a signed-in user", async () => {
    signInAs(null)

    expect((await post(photo)).status).toBe(401)
  })
})
