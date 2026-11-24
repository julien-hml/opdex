import { Hono } from "hono"
import { optionalUser } from "../middleware/auth"
import type { AppEnv } from "../types/http"

export const meRoutes = new Hono<AppEnv>().get(
  "/",
  optionalUser,
  ({ var: { send, user } }) =>
    send(
      user
        ? { id: user.id, name: user.name, email: user.email, image: user.image }
        : null,
    ),
)
