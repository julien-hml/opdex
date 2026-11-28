import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { isAdmin } from "../lib/admin/is-admin"
import {
  getUserSettings,
  updateUserSettings,
} from "../lib/settings/user-settings"
import { optionalUser, requireUser } from "../middleware/auth"
import { userSettingsBodySchema } from "../schemas/settings"
import type { AppEnv } from "../types/http"

export const meRoutes = new Hono<AppEnv>()
  .get("/", optionalUser, async ({ var: { db, send, user } }) =>
    send(
      user
        ? {
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
            isAdmin: isAdmin(user),
            settings: await getUserSettings(db, user.id),
          }
        : null,
    ),
  )
  .put(
    "/settings",
    requireUser,
    zValidator("json", userSettingsBodySchema),
    async ({ req, var: { db, send, user } }) =>
      send(
        await updateUserSettings(db, {
          userId: user.id,
          ...req.valid("json"),
        }),
      ),
  )
