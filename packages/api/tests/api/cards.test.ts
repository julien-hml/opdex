import { beforeEach, describe, expect, it, vi } from "vitest"
import { createApp } from "../../src/app"
import { getCard } from "../../src/lib/cards/get-card"
import { searchCards } from "../../src/lib/cards/search-cards"
import { testDatabase, testEnv } from "./helpers/app"

vi.mock("../../src/lib/cards/search-cards")
vi.mock("../../src/lib/cards/get-card")

const app = createApp({ database: testDatabase })
const PRINT_ID = "5b8f0a52-1d0e-4a4c-9c55-3f2a2b7c9d10"

describe("GET /api/cards", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(searchCards).mockResolvedValue({
      items: [],
      total: 0,
      nextPage: null,
    })
  })

  it("passes the parsed filters and returns pagination in meta", async () => {
    const response = await app.request(
      "/api/cards?lang=fr&q=luffy&set=OP-09&color=Red&price=5-20&page=2&pageSize=30",
      {},
      testEnv,
    )

    expect(await response.json()).toEqual({
      result: [],
      meta: { total: 0, nextPage: null, language: "fr" },
    })
    expect(searchCards).toHaveBeenCalledWith(testDatabase, {
      language: "fr",
      q: "luffy",
      set: "OP-09",
      color: "Red",
      price: "5-20",
      // Collector-number order unless asked.
      sort: "number",
      page: 2,
      pageSize: 30,
    })
  })

  it.each([
    "color=Pink",
    "rarity=Mythic",
    "price=1000-plus",
    "sort=random",
    "pageSize=1000",
    "page=0",
  ])("rejects invalid filters (%s)", async (query) => {
    const response = await app.request(`/api/cards?${query}`, {}, testEnv)

    expect(response.status).toBe(400)
    expect(searchCards).not.toHaveBeenCalled()
  })
})

describe("GET /api/cards/:printId", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns the card detail", async () => {
    vi.mocked(getCard).mockResolvedValue({ printId: PRINT_ID } as never)

    const response = await app.request(
      `/api/cards/${PRINT_ID}?lang=jp`,
      {},
      testEnv,
    )

    expect(response.status).toBe(200)
    expect(getCard).toHaveBeenCalledWith(testDatabase, {
      printId: PRINT_ID,
      language: "jp",
    })
  })

  it("returns 404 for an unknown print and 400 for a non-uuid", async () => {
    vi.mocked(getCard).mockResolvedValue(null)

    expect(
      (await app.request(`/api/cards/${PRINT_ID}`, {}, testEnv)).status,
    ).toBe(404)
    expect((await app.request("/api/cards/OP01-001", {}, testEnv)).status).toBe(
      400,
    )
  })
})
