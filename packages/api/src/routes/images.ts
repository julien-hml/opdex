import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { z } from "zod"
import type { CardLanguage } from "../lib/cards/constants"
import { fetchWithRetry } from "../lib/images/fetch-with-retry"
import { imageContentType } from "../lib/images/image-content-type"
import { officialImageUrl } from "../lib/images/official-image-url"
import { logger } from "../lib/logger/logger"
import { cardLanguageSchema } from "../schemas/cards"
import type { AppEnv } from "../types/http"

const ONE_WEEK_IN_SECONDS = 60 * 60 * 24 * 7
const CACHE_CONTROL = `public, max-age=${ONE_WEEK_IN_SECONDS}, immutable`

// Cloudflare-only fetch option (ignored elsewhere): cache at the edge.
// Only successes are kept: a plain `cacheTtl` also caches 404s/5xx, so an
// Image fetched before the official site published it stayed broken a week.
const EDGE_CACHE = {
  cf: {
    cacheEverything: true,
    cacheTtlByStatus: { "200-299": ONE_WEEK_IN_SECONDS, "300-599": 0 },
  },
} as RequestInit

const paramsSchema = z.object({
  lang: cardLanguageSchema,
  // Only card images ("OP01-001_p1.png", French ones are .webp), so this is
  // Never an open proxy.
  file: z
    .string()
    .regex(/^[A-Z0-9]+-[A-Z0-9]+(?:_[a-z0-9]+)?\.(?:png|webp|jpg)$/iu),
})

// No execution context outside Workers (e.g. `app.request` in tests).
const inBackground = async (
  executionCtx: () => { waitUntil: (promise: Promise<unknown>) => void },
  promise: Promise<unknown>,
) => {
  try {
    executionCtx().waitUntil(promise)
  } catch {
    await promise
  }
}

const fromOfficialSite = async (lang: CardLanguage, file: string) => {
  const startedAt = Date.now()
  const upstream = await fetchWithRetry(
    officialImageUrl(lang, file),
    EDGE_CACHE,
  )

  if (!upstream?.ok) {
    logger.warn(
      {
        lang,
        file,
        status: upstream?.status ?? "timeout",
        ms: Date.now() - startedAt,
      },
      "Card image upstream failed",
    )

    return null
  }

  return {
    // Buffered: R2 only accepts streams of a known length.
    bytes: await upstream.arrayBuffer(),
    contentType: upstream.headers.get("content-type") ?? imageContentType(file),
  }
}

// The official CDN sends `Cross-Origin-Resource-Policy: same-site`, so the
// Images cannot be hot-linked: the Worker serves them. They come from the R2
// Mirror (`pnpm images:mirror`), because the official site drops many of the
// Worker's connections (522). An image missing there (a new set) is fetched
// From the official site once and saved to R2 for the next requests.
export const imagesRoutes = new Hono<AppEnv>().get(
  "/:lang/:file",
  zValidator("param", paramsSchema),
  async (ctx) => {
    const { lang, file } = ctx.req.valid("param")
    const { fail } = ctx.var
    const store = ctx.env.CARD_IMAGES
    const key = `${lang}/${file}`
    const mirrored = await store?.get(key)

    if (mirrored) {
      return ctx.body(mirrored.body, 200, {
        "content-type":
          mirrored.httpMetadata?.contentType ?? imageContentType(file),
        "cache-control": CACHE_CONTROL,
      })
    }

    const official = await fromOfficialSite(lang, file)

    if (!official) {
      return fail("notFound", "Image not found")
    }

    const { bytes, contentType } = official

    if (store) {
      await inBackground(
        () => ctx.executionCtx,
        store
          .put(key, bytes, { httpMetadata: { contentType } })
          .catch((err: unknown) => {
            logger.warn({ key, err: String(err) }, "Card image not mirrored")
          }),
      )
    }

    return ctx.body(bytes, 200, {
      "content-type": contentType,
      "cache-control": CACHE_CONTROL,
    })
  },
)
