import { afterEach, describe, expect, it, vi } from "vitest"
import { createApp } from "../../src/app"
import type { CardImageStore } from "../../src/types/http"
import { testDatabase, testEnv } from "./helpers/app"

const app = createApp({ database: testDatabase })

const storeWith = (objects: Record<string, string>): CardImageStore => ({
  get: (key) => {
    const value = objects[key]

    return Promise.resolve(
      value
        ? {
            body: new Response(value).body!,
            httpMetadata: { contentType: "image/webp" },
          }
        : null,
    )
  },
})

const requestImage = (path: string, store: CardImageStore) =>
  app.request(`/api/images/${path}`, {}, { ...testEnv, CARD_IMAGES: store })

describe("GET /api/images/:lang/:file", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("serves the mirrored image with long cache headers", async () => {
    const response = await requestImage(
      "fr/OP18-003.webp",
      storeWith({ "fr/OP18-003.webp": "webp-bytes" }),
    )

    expect(response.status).toBe(200)
    expect(await response.text()).toBe("webp-bytes")
    expect(response.headers.get("content-type")).toBe("image/webp")
    expect(response.headers.get("cache-control")).toContain("immutable")
  })

  it("returns 404 without asking the official site", async () => {
    const fetchMock = vi.fn()

    vi.stubGlobal("fetch", fetchMock)

    const response = await requestImage("en/OP18-002.png", storeWith({}))

    expect(response.status).toBe(404)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each(["../secret.png", "OP01-001.svg", "evil.com%2Fx.png"])(
    "refuses anything but a card image (%s)",
    async (file) => {
      const response = await requestImage(`en/${file}`, storeWith({}))

      expect(response.status).not.toBe(200)
    },
  )
})
