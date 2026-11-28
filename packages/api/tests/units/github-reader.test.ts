import { describe, expect, it, vi } from "vitest"
import { githubReader } from "../../src/lib/import/load-packs"

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status })

describe("githubReader", () => {
  it("lists packs from packs.json, not the GitHub API", async () => {
    const fetchFn = vi.fn(() =>
      Promise.resolve(json({ "550118": {}, "550901": {}, "not-a-pack": {} })),
    )

    await expect(
      githubReader(fetchFn as typeof fetch).listPackIds("japanese"),
    ).resolves.toEqual(["550118", "550901"])
    expect(fetchFn).toHaveBeenCalledWith(
      "https://raw.githubusercontent.com/buhbbl/punk-records/main/japanese/packs.json",
    )
  })

  it("fails when packs.json cannot be read", async () => {
    const fetchFn = vi.fn(() => Promise.resolve(json(null, 503)))

    await expect(
      githubReader(fetchFn as typeof fetch).listPackIds("japanese"),
    ).rejects.toThrow("Listing japanese packs failed: 503")
  })

  it("reads at most 6 files at a time", async () => {
    let active = 0
    let peak = 0
    const fetchFn = vi.fn(async () => {
      active += 1
      peak = Math.max(peak, active)
      await new Promise((resolve) => {
        setTimeout(resolve, 5)
      })
      active -= 1

      return json([])
    })
    const reader = githubReader(fetchFn)

    await Promise.all(
      Array.from({ length: 20 }, (_, i) => reader.readJson(`f${i}.json`)),
    )

    expect(fetchFn).toHaveBeenCalledTimes(20)
    expect(peak).toBe(6)
  })
})
