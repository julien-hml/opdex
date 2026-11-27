import {
  type ImageFile,
  catalogImageFiles,
} from "../src/lib/images/catalog-image-files"
import { fetchWithRetry } from "../src/lib/images/fetch-with-retry"
import { imageContentType } from "../src/lib/images/image-content-type"
import { officialImageUrl } from "../src/lib/images/official-image-url"
import { buildCatalog } from "../src/lib/import/build-catalog"
import { githubReader, loadPacks } from "../src/lib/import/load-packs"
import { logger } from "../src/lib/logger/logger"
import "./load-env"

// Copies every card image of the catalog from the official sites into the R2
// Bucket the Worker serves them from (CARD_IMAGES in apps/web/wrangler.jsonc).
// Only images not mirrored yet are downloaded, so it is cheap to run again.
//
// Usage: CLOUDFLARE_ACCOUNT_ID=… CLOUDFLARE_API_TOKEN=… pnpm images:mirror
// (the token needs "Workers R2 Storage: Edit").
const BUCKET = "opdex-card-images"
const CONCURRENCY = 8

const { CLOUDFLARE_ACCOUNT_ID: accountId, CLOUDFLARE_API_TOKEN: token } =
  process.env

if (!accountId || !token) {
  throw new Error("CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN are required")
}

const objectsUrl = `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${BUCKET}/objects`
const authorization = { authorization: `Bearer ${token}` }

type ListPage = {
  result: { key: string }[]
  result_info?: { cursor?: string; is_truncated?: boolean }
}

const listMirroredKeys = async () => {
  const keys = new Set<string>()
  let cursor = ""

  do {
    // eslint-disable-next-line no-await-in-loop
    const response = await fetch(
      `${objectsUrl}?per_page=1000${cursor && `&cursor=${cursor}`}`,
      { headers: authorization },
    )

    if (!response.ok) {
      throw new Error(`Listing ${BUCKET} failed: ${response.status}`)
    }

    // eslint-disable-next-line no-await-in-loop
    const page = (await response.json()) as ListPage

    for (const { key } of page.result) {
      keys.add(key)
    }

    cursor = page.result_info?.is_truncated
      ? (page.result_info.cursor ?? "")
      : ""
  } while (cursor)

  return keys
}

type Outcome = "mirrored" | "missing" | "failed"

const mirror = async ({ language, file, key }: ImageFile): Promise<Outcome> => {
  const upstream = await fetchWithRetry(officialImageUrl(language, file), {})

  if (upstream?.status === 404) {
    return "missing"
  }

  if (!upstream?.ok) {
    return "failed"
  }

  const uploaded = await fetch(`${objectsUrl}/${key}`, {
    method: "PUT",
    headers: {
      ...authorization,
      "content-type":
        upstream.headers.get("content-type") ?? imageContentType(file),
    },
    body: await upstream.arrayBuffer(),
  })

  return uploaded.ok ? "mirrored" : "failed"
}

const packs = await loadPacks(githubReader())
const files = catalogImageFiles(buildCatalog(packs).localizations)
const mirrored = await listMirroredKeys()
const todo = files.filter(({ key }) => !mirrored.has(key))

logger.info(
  { images: files.length, alreadyMirrored: mirrored.size, todo: todo.length },
  "Mirroring card images...",
)

const results: Record<Outcome, string[]> = {
  mirrored: [],
  missing: [],
  failed: [],
}
let next = 0

const worker = async () => {
  while (next < todo.length) {
    const image = todo[next]

    next += 1
    // eslint-disable-next-line no-await-in-loop
    const outcome = await mirror(image)

    results[outcome].push(image.key)

    if (results.mirrored.length % 500 === 0 && outcome === "mirrored") {
      logger.info({ mirrored: results.mirrored.length }, "Progress")
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker))

logger.info(
  {
    mirrored: results.mirrored.length,
    // Listed in the dataset but not on the official site: nothing to copy.
    missing: results.missing,
    failed: results.failed,
  },
  "Card images mirrored",
)

if (results.failed.length > 0) {
  process.exitCode = 1
}
