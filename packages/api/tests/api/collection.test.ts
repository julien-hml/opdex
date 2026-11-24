import { beforeEach, describe, expect, it, vi } from "vitest"
import { createApp } from "../../src/app"
import { getQuantities } from "../../src/lib/collection/get-quantities"
import {
  isPrintReleasedIn,
  setQuantity,
} from "../../src/lib/collection/set-quantity"
import { buildAuthUser, testDatabase, testEnv } from "./helpers/app"
import { signInAs } from "./helpers/auth"

vi.mock("../../src/auth", async () => {
  const helpers = await import("./helpers/auth")

  return { createAuth: () => helpers.fakeAuth }
})
vi.mock("../../src/lib/collection/set-quantity")
vi.mock("../../src/lib/collection/get-quantities")

const app = createApp({ database: testDatabase })
const user = buildAuthUser()
const PRINT_ID = "5b8f0a52-1d0e-4a4c-9c55-3f2a2b7c9d10"

const put = (body: unknown, lang = "fr") =>
  app.request(
    `/api/collection/prints/${PRINT_ID}/${lang}`,
    {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    },
    testEnv,
  )

describe("collection routes", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    signInAs(user)
    vi.mocked(isPrintReleasedIn).mockResolvedValue(true)
  })

  it("requires a signed-in user", async () => {
    signInAs(null)

    const response = await app.request("/api/collection/summary", {}, testEnv)

    expect(response.status).toBe(401)
  })

  it("sets the quantity of a print for the current user", async () => {
    vi.mocked(setQuantity).mockResolvedValue({
      userId: user.id,
      printId: PRINT_ID,
      language: "fr",
      quantity: 2,
    })

    const response = await put({ quantity: 2 })

    expect(response.status).toBe(200)
    expect(setQuantity).toHaveBeenCalledWith(testDatabase, {
      userId: user.id,
      printId: PRINT_ID,
      language: "fr",
      quantity: 2,
    })
  })

  it.each([{ quantity: -1 }, { quantity: 1.5 }, { quantity: 1000 }, {}])(
    "rejects an invalid quantity (%o)",
    async (body) => {
      expect((await put(body)).status).toBe(400)
      expect(setQuantity).not.toHaveBeenCalled()
    },
  )

  it("returns 404 when the print does not exist in that language", async () => {
    vi.mocked(isPrintReleasedIn).mockResolvedValue(false)

    expect((await put({ quantity: 1 })).status).toBe(404)
    expect(setQuantity).not.toHaveBeenCalled()
  })

  it("returns the quantities of the user in a language", async () => {
    vi.mocked(getQuantities).mockResolvedValue({ [PRINT_ID]: 2 })

    const response = await app.request(
      "/api/collection/quantities?lang=jp",
      {},
      testEnv,
    )

    expect(await response.json()).toEqual({
      result: { [PRINT_ID]: 2 },
      meta: {},
    })
    expect(getQuantities).toHaveBeenCalledWith(testDatabase, {
      userId: user.id,
      language: "jp",
    })
  })
})
