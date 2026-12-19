import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { fetchWithRetry } from "../../src/lib/images/fetch-with-retry"
import { createFileImageStore } from "../../src/lib/self-host/file-image-store"

vi.mock("../../src/lib/images/fetch-with-retry")

let dir = ""

const text = (image: { body: ReadableStream } | null) =>
  image ? new Response(image.body).text() : Promise.resolve(null)

beforeEach(async () => {
  vi.clearAllMocks()
  dir = await mkdtemp(join(tmpdir(), "opdex-images-"))
})

afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

describe("createFileImageStore", () => {
  it("serves an image already on disk", async () => {
    await mkdir(join(dir, "en"))
    await writeFile(join(dir, "en", "OP01-001.png"), "local")

    const image = await createFileImageStore(dir).get("en/OP01-001.png")

    expect(await text(image)).toBe("local")
    expect(image?.httpMetadata?.contentType).toBe("image/png")
    expect(fetchWithRetry).not.toHaveBeenCalled()
  })

  it("copies a missing image from the official site once", async () => {
    vi.mocked(fetchWithRetry).mockResolvedValue(new Response("official"))

    const store = createFileImageStore(dir)

    expect(await text(await store.get("fr/OP01-001.webp"))).toBe("official")
    expect(await text(await store.get("fr/OP01-001.webp"))).toBe("official")
    expect(fetchWithRetry).toHaveBeenCalledOnce()
    expect(vi.mocked(fetchWithRetry).mock.calls[0][0]).toContain(
      "fr.onepiece-cardgame.com",
    )
    expect(await readFile(join(dir, "fr", "OP01-001.webp"), "utf8")).toBe(
      "official",
    )
  })

  it("returns null when the official site has no such image", async () => {
    vi.mocked(fetchWithRetry).mockResolvedValue(
      new Response(null, { status: 404 }),
    )

    expect(await createFileImageStore(dir).get("en/ZZ99-999.png")).toBeNull()
  })
})
