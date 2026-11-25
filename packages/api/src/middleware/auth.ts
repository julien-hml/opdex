import { createMiddleware } from "hono/factory"
import type { AuthUser } from "../auth"
import type { AppEnv } from "../types/http"

type WithUser<TUser> = AppEnv & { Variables: { user: TUser } }

export const optionalUser = createMiddleware<WithUser<AuthUser | null>>(
  async ({ req, set, var: { auth } }, next) => {
    const session = await auth.api.getSession({ headers: req.raw.headers })

    set("user", session?.user ?? null)
    await next()
  },
)

export const requireUser = createMiddleware<WithUser<AuthUser>>(
  async ({ req, set, var: { auth, fail } }, next) => {
    const session = await auth.api.getSession({ headers: req.raw.headers })

    if (!session) {
      return fail("unauthorized")
    }

    set("user", session.user)

    return next()
  },
)
