import { beforeEach, describe, expect, it, vi } from "vitest"
import { createApp } from "../../src/app"
import { listCollectionCards } from "../../src/lib/collection/list-collection-cards"
import { isPrintReleasedIn } from "../../src/lib/collection/set-quantity"
import { getWantedPrintIds, setWanted } from "../../src/lib/collection/wanted"
import { buildAuthUser, testDatabase, testEnv } from "./helpers/app"
import { signInAs } from "./helpers/auth"

vi.mock("../../src/auth", async () => {
  const helpers = await import("./helpers/auth")

  return { createAuth: () => helpers.fakeAuth }
})
vi.mock("../../src/lib/collection/set-quantity")
vi.mock("../../src/lib/collection/wanted")
vi.mock("../../src/lib/collection/list-collection-cards", async (orig) => ({
  ...(await orig<object>()),
  listCollectionCards: vi.fn(),
}))

const app = createApp({ database: testDatabase })
const user = buildAuthUser()
const PRINT_ID = "5b8f0a52-1d0e-4a4c-9c55-3f2a2b7c9d10"

const put = (body: unknown) =>
  app.request(
    `/api/collection/wanted/${PRINT_ID}/jp`,
    {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    },
    testEnv,
  )

describe("wanted routes", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    signInAs(user)
    vi.mocked(isPrintReleasedIn).mockResolvedValue(true)
  })

  it("lists the wanted print ids of a language", async () => {
    vi.mocked(getWantedPrintIds).mockResolvedValue([PRINT_ID])

    const response = await app.request(
      "/api/collection/wanted?lang=fr",
      {},
      testEnv,
    )

    expect(await response.json()).toEqual({ result: [PRINT_ID], meta: {} })
    expect(getWantedPrintIds).toHaveBeenCalledWith(testDatabase, {
      userId: user.id,
      language: "fr",
    })
  })

  it("toggles a print for the current user", async () => {
    vi.mocked(setWanted).mockResolvedValue({
      userId: user.id,
      printId: PRINT_ID,
      language: "jp",
      wanted: true,
    })

    expect((await put({ wanted: true })).status).toBe(200)
    expect(setWanted).toHaveBeenCalledWith(testDatabase, {
      userId: user.id,
      printId: PRINT_ID,
      language: "jp",
      wanted: true,
    })
  })

  it.each([{}, { wanted: "yes" }])("rejects %o", async (body) => {
    expect((await put(body)).status).toBe(400)
    expect(setWanted).not.toHaveBeenCalled()
  })

  it("returns 404 when the print does not exist in that language", async () => {
    vi.mocked(isPrintReleasedIn).mockResolvedValue(false)

    expect((await put({ wanted: true })).status).toBe(404)
    expect(setWanted).not.toHaveBeenCalled()
  })

  it("requires a signed-in user", async () => {
    signInAs(null)

    expect((await put({ wanted: true })).status).toBe(401)
  })

  it("lists the cards of a collection view", async () => {
    vi.mocked(listCollectionCards).mockResolvedValue([])

    await app.request("/api/collection/cards?lang=en&view=wanted", {}, testEnv)

    expect(listCollectionCards).toHaveBeenCalledWith(testDatabase, {
      userId: user.id,
      language: "en",
      view: "wanted",
    })
  })
})
