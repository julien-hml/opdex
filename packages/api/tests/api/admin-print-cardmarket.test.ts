import { beforeEach, describe, expect, it, vi } from "vitest"
import { fixtureCatalog } from "../../scripts/cardmarket-fixture"
import { createApp } from "../../src/app"
import { getPriceOverride } from "../../src/lib/prices/get-price-override"
import { removePriceOverride } from "../../src/lib/prices/remove-price-override"
import { setPriceOverride } from "../../src/lib/prices/set-price-override"
import { cardmarketSource, syncPrices } from "../../src/lib/prices/sync-prices"
import { buildAuthUser, testDatabase, testEnv } from "./helpers/app"
import { signInAs } from "./helpers/auth"

vi.mock("../../src/auth", async () => {
  const helpers = await import("./helpers/auth")

  return { createAuth: () => helpers.fakeAuth }
})
vi.mock("../../src/lib/prices/get-price-override")
vi.mock("../../src/lib/prices/set-price-override")
vi.mock("../../src/lib/prices/remove-price-override")
vi.mock("../../src/lib/prices/sync-prices", () => ({
  cardmarketSource: vi.fn(),
  syncPrices: vi.fn(),
}))

const app = createApp({ database: testDatabase })
const printId = "0c8f6a52-3c1a-4c55-9c84-6a3e5f0d2b11"
const base = `/api/admin/prints/${printId}`
const synced = {
  history: 1,
  prints: 1,
  priced: 1,
  pricedAt: new Date("2026-11-28T04:00:00Z"),
}
const PAGE =
  "https://www.cardmarket.com/fr/OnePiece/Products/Singles/Premium-Card-Collection-25th-Edition/Roronoa-Zoro-OP01-001?language=7"

const choose = (body: object) =>
  app.request(
    `${base}/cardmarket-product`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
    testEnv,
  )

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(cardmarketSource).mockReturnValue(fixtureCatalog)
  vi.mocked(syncPrices).mockResolvedValue(synced)
  vi.mocked(getPriceOverride).mockResolvedValue({
    code: "OP01-001",
    chosen: null,
  })
  signInAs(buildAuthUser({ role: "admin" }))
})

describe("GET /api/admin/prints/:printId/cardmarket-products", () => {
  it("lists the card number's products and the admin's choice", async () => {
    vi.mocked(getPriceOverride).mockResolvedValue({
      code: "OP01-001",
      chosen: { idProduct: 698917, path: null },
    })

    const response = await app.request(
      `${base}/cardmarket-products?lang=jp`,
      {},
      testEnv,
    )
    const { result } = (await response.json()) as {
      result: { products: { idProduct: number }[]; chosen: unknown }
    }

    expect(response.status).toBe(200)
    expect(result.products).toHaveLength(8)
    expect(result.chosen).toEqual({ idProduct: 698917, path: null })
    expect(getPriceOverride).toHaveBeenCalledWith(testDatabase, {
      printId,
      market: "jp",
    })
  })

  it("is 404 for an unknown print", async () => {
    vi.mocked(getPriceOverride).mockResolvedValue(null)

    expect(
      (await app.request(`${base}/cardmarket-products`, {}, testEnv)).status,
    ).toBe(404)
  })
})

describe("PUT /api/admin/prints/:printId/cardmarket-product", () => {
  it("keeps the admin's product and its page, then prices the print", async () => {
    const response = await choose({ lang: "fr", idProduct: 698917, url: PAGE })

    expect(response.status).toBe(200)
    expect(setPriceOverride).toHaveBeenCalledWith(testDatabase, {
      printId,
      market: "en",
      cardmarketProductId: 698917,
      cardmarketPath:
        "Products/Singles/Premium-Card-Collection-25th-Edition/Roronoa-Zoro-OP01-001",
    })
    expect(syncPrices).toHaveBeenCalledWith(
      testDatabase,
      expect.any(Function),
      { printIds: [printId] },
    )
  })

  it("rejects a product of another card", async () => {
    const response = await choose({ lang: "jp", idProduct: 1 })

    expect(response.status).toBe(400)
    expect(setPriceOverride).not.toHaveBeenCalled()
  })

  it("rejects a link that is not a Cardmarket product page", async () => {
    const response = await choose({
      lang: "jp",
      idProduct: 698917,
      url: "https://www.cardmarket.com/fr/OnePiece/Products/Search?searchString=OP01-001",
    })

    expect(response.status).toBe(400)
    expect(setPriceOverride).not.toHaveBeenCalled()
  })

  it("is forbidden to users who are not admins", async () => {
    signInAs(buildAuthUser({ role: "user" }))

    expect((await choose({ lang: "jp", idProduct: 698917 })).status).toBe(403)
    expect(setPriceOverride).not.toHaveBeenCalled()
  })
})

describe("DELETE /api/admin/prints/:printId/cardmarket-product", () => {
  it("goes back to the automatic match and prices the print again", async () => {
    const response = await app.request(
      `${base}/cardmarket-product?lang=jp`,
      { method: "DELETE" },
      testEnv,
    )

    expect(response.status).toBe(200)
    expect(removePriceOverride).toHaveBeenCalledWith(testDatabase, {
      printId,
      market: "jp",
    })
    expect(syncPrices).toHaveBeenCalled()
  })
})
