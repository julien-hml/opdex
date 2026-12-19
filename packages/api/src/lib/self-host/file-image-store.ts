import { createReadStream } from "node:fs"
import { mkdir, rename, stat, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { Readable } from "node:stream"
import type { CardImageStore } from "../../types/http"
import type { CardLanguage } from "../cards/constants"
import { fetchWithRetry } from "../images/fetch-with-retry"
import { imageContentType } from "../images/image-content-type"
import { officialImageUrl } from "../images/official-image-url"

const exists = async (path: string) => {
  try {
    return (await stat(path)).isFile()
  } catch {
    return false
  }
}

const read = (path: string, key: string) => ({
  body: Readable.toWeb(createReadStream(path)) as ReadableStream,
  httpMetadata: { contentType: imageContentType(key) },
})

// Self-hosted stand-in for the R2 bucket: images are kept on disk under
// `<dir>/<lang>/<file>`. A missing one is copied from the official site on its
// First request (outside Workers the official site answers), so no mirror run
// Is needed. The image route has already validated the key.
export const createFileImageStore = (dir: string): CardImageStore => ({
  get: async (key) => {
    const path = join(dir, key)

    if (await exists(path)) {
      return read(path, key)
    }

    const [language, file] = key.split("/") as [CardLanguage, string]
    const upstream = await fetchWithRetry(officialImageUrl(language, file), {})

    if (!upstream?.ok) {
      return null
    }

    // Write then rename, so a concurrent request never reads half a file.
    const temporary = `${path}.${crypto.randomUUID()}.tmp`

    await mkdir(dirname(path), { recursive: true })
    await writeFile(temporary, Buffer.from(await upstream.arrayBuffer()))
    await rename(temporary, path)

    return read(path, key)
  },
})
