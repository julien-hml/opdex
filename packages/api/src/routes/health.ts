import { Hono } from "hono"
import { checkDatabase } from "../lib/health/check-database"
import type { AppEnv } from "../types/http"

export const healthRoutes = new Hono<AppEnv>().get(
  "/",
  async ({ var: { db, send, fail } }) => {
    if (!(await checkDatabase(db))) {
      return fail("serviceUnavailable", "Database unreachable")
    }

    return send({ status: "ok" as const })
  },
)
