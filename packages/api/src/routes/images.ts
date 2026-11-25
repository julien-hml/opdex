import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { z } from "zod"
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
const EDGE_CACHE = {
  cf: { cacheEverything: true, cacheTtl: ONE_WEEK_IN_SECONDS },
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
    const upstream = await fetch(
      `https://${HOSTS[lang]}/images/cardlist/card/${file}`,
      EDGE_CACHE,
    )

    if (!upstream.ok || !upstream.body) {
      return fail("notFound", "Image not found")
    }

    return body(upstream.body, 200, {
      "content-type": upstream.headers.get("content-type") ?? "image/png",
      "cache-control": `public, max-age=${ONE_WEEK_IN_SECONDS}, immutable`,
    })
  },
)
