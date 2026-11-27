import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { z } from "zod"
import { fetchWithRetry } from "../lib/images/fetch-with-retry"
import { logger } from "../lib/logger/logger"
import { cardLanguageSchema } from "../schemas/cards"
import type { AppEnv } from "../types/http"

// Official card list hosts per language.
const HOSTS = {
  en: "en.onepiece-cardgame.com",
  jp: "www.onepiece-cardgame.com",
  fr: "fr.onepiece-cardgame.com",
} as const

const ONE_WEEK_IN_SECONDS = 60 * 60 * 24 * 7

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

// The official CDN sends `Cross-Origin-Resource-Policy: same-site`, so the
// Images cannot be hot-linked: the Worker serves them (cached at the edge).
export const imagesRoutes = new Hono<AppEnv>().get(
  "/:lang/:file",
  zValidator("param", paramsSchema),
  async ({ req, body, var: { fail } }) => {
    const { lang, file } = req.valid("param")
    const startedAt = Date.now()
    const upstream = await fetchWithRetry(
      // `?v=` is ignored upstream; bump it to drop the edge cache (no purge
      // On workers.dev).
      `https://${HOSTS[lang]}/images/cardlist/card/${file}?v=2`,
      EDGE_CACHE,
    )

    if (!upstream?.ok || !upstream.body) {
      logger.warn(
        {
          lang,
          file,
          status: upstream?.status ?? "timeout",
          ms: Date.now() - startedAt,
        },
        "Card image upstream failed",
      )

      return fail("notFound", "Image not found")
    }

    return body(upstream.body, 200, {
      "content-type": upstream.headers.get("content-type") ?? "image/png",
      "cache-control": `public, max-age=${ONE_WEEK_IN_SECONDS}, immutable`,
    })
  },
)
