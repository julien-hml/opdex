import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { z } from "zod"
import { imageContentType } from "../lib/images/image-content-type"
import { cardLanguageSchema } from "../schemas/cards"
import type { AppEnv } from "../types/http"

const ONE_WEEK_IN_SECONDS = 60 * 60 * 24 * 7

const paramsSchema = z.object({
  lang: cardLanguageSchema,
  // Only card images ("OP01-001_p1.png", French ones are .webp).
  file: z
    .string()
    .regex(/^[A-Z0-9]+-[A-Z0-9]+(?:_[a-z0-9]+)?\.(?:png|webp|jpg)$/iu),
})

// Card images are served from the R2 mirror of the official sites, filled by
// `pnpm images:mirror` (.github/workflows/images.yml). The official CDN cannot
// Be hot-linked (CORP same-site) and drops many connections from Workers.
export const imagesRoutes = new Hono<AppEnv>().get(
  "/:lang/:file",
  zValidator("param", paramsSchema),
  async ({ req, env, body, var: { fail } }) => {
    const { lang, file } = req.valid("param")
    const image = await env.CARD_IMAGES?.get(`${lang}/${file}`)

    if (!image) {
      return fail("notFound", "Image not found")
    }

    return body(image.body, 200, {
      "content-type": image.httpMetadata?.contentType ?? imageContentType(file),
      "cache-control": `public, max-age=${ONE_WEEK_IN_SECONDS}, immutable`,
    })
  },
)
