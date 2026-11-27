import { afterEach, describe, expect, it, vi } from "vitest"
import { createApp } from "../../src/app"
import { testDatabase, testEnv } from "./helpers/app"

const app = createApp({ database: testDatabase })

const mockUpstream = (response: Response) => {
  const fetchMock = vi.fn().mockResolvedValue(response)

  vi.stubGlobal("fetch", fetchMock)

  return fetchMock
}

describe("GET /api/images/:lang/:file", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("proxies the official image with long cache headers", async () => {
    const fetchMock = mockUpstream(
      new Response("png-bytes", { headers: { "content-type": "image/png" } }),
    )

    const response = await app.request(
      "/api/images/fr/OP09-001_p1.webp",
      {},
      testEnv,
    )

    expect(response.status).toBe(200)
    expect(await response.text()).toBe("png-bytes")
    expect(response.headers.get("cache-control")).toContain("immutable")
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "https://fr.onepiece-cardgame.com/images/cardlist/card/OP09-001_p1.webp?v=2",
    )
  })

  it("maps Japanese to the main official site", async () => {
    const fetchMock = mockUpstream(new Response("png"))

    await app.request("/api/images/jp/ST01-001.png", {}, testEnv)

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "https://www.onepiece-cardgame.com/images/cardlist/card/ST01-001.png?v=2",
    )
  })

  it.each(["../secret.png", "OP01-001.svg", "evil.com%2Fx.png"])(
    "refuses anything but a card image (%s)",
    async (file) => {
      const fetchMock = mockUpstream(new Response("x"))

      const response = await app.request(`/api/images/en/${file}`, {}, testEnv)

      expect(response.status).not.toBe(200)
      expect(fetchMock).not.toHaveBeenCalled()
    },
  )

  it("returns 404 when the official site has no such image", async () => {
    mockUpstream(new Response("missing", { status: 404 }))

    const response = await app.request(
      "/api/images/en/OP99-999.png",
      {},
      testEnv,
    )

    expect(response.status).toBe(404)
  })

  it("only caches successful upstream responses at the edge", async () => {
    const fetchMock = mockUpstream(new Response("png"))

    await app.request("/api/images/en/OP18-002.png", {}, testEnv)

    const init = fetchMock.mock.calls[0]?.[1] as {
      cf: { cacheTtl?: number; cacheTtlByStatus: Record<string, number> }
    }

    expect(init.cf.cacheTtl).toBeUndefined()
    expect(init.cf.cacheTtlByStatus["300-599"]).toBe(0)
  })

  it("retries when the official site cannot be reached", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("", { status: 522 }))
      .mockRejectedValueOnce(new DOMException("timeout", "TimeoutError"))
      .mockResolvedValueOnce(new Response("png"))

    vi.stubGlobal("fetch", fetchMock)

    const response = await app.request(
      "/api/images/fr/OP18-003.webp",
      {},
      testEnv,
    )

    expect(response.status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it("does not retry an image the official site does not have", async () => {
    const fetchMock = mockUpstream(new Response("missing", { status: 404 }))

    await app.request("/api/images/en/OP99-999.png", {}, testEnv)

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
