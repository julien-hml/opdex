import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { scanCard } from "../lib/scan/scan-card"
import { requireUser } from "../middleware/auth"
import { scanBodySchema } from "../schemas/scan"
import type { AppEnv } from "../types/http"

// A photo of a card -> the print (and, unless turned off, one more copy).
export const scanRoutes = new Hono<AppEnv>().post(
  "/",
  requireUser,
  zValidator("json", scanBodySchema),
  async ({ req, env, var: { db, send, fail, user, claude } }) => {
    if (!claude) {
      return fail("serviceUnavailable", "The card scanner is not configured")
    }

    const { image, mediaType } = req.valid("json")

    return send(
      await scanCard(
        db,
        { claude, images: env.CARD_IMAGES },
        { userId: user.id, photo: { data: image, mediaType } },
      ),
    )
  },
)
