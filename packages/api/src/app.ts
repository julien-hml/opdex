import { createMiddleware } from "hono/factory"
import { type Database, createDatabase } from "./db"
import { parseEnv } from "./env"
import { fail, send } from "./lib/http/context"
import { factory } from "./lib/http/factory"
import { logger } from "./lib/logger/logger"
import { healthRoutes } from "./routes/health"
import type { AppEnv } from "./types/http"

type CreateAppOptions = {
  // Inject a long-lived database (tests, Node scripts). Without it a client is
  // Created per request from the bindings and closed once the response is sent.
  database?: Database
}

const closeAfterResponse = async (
  executionCtx: () => { waitUntil: (promise: Promise<unknown>) => void },
  closing: Promise<void>,
) => {
  try {
    executionCtx().waitUntil(closing)
  } catch {
    // No execution context outside Workers (e.g. `app.request` in tests).
    await closing
  }
}

const contextMiddleware = ({ database }: CreateAppOptions) =>
  createMiddleware<AppEnv>(async (ctx, next) => {
    const env = parseEnv(ctx.env)
    const perRequest = database ? null : createDatabase(env.DATABASE_URL)

    ctx.set("env", env)
    ctx.set("db", database ?? perRequest!.db)
    ctx.set("send", send(ctx))
    ctx.set("fail", fail(ctx))

    await next()

    if (perRequest) {
      await closeAfterResponse(() => ctx.executionCtx, perRequest.close())
    }
  })

export const createApp = (options: CreateAppOptions = {}) => {
  const app = factory.createApp().basePath("/api")

  app.use("*", contextMiddleware(options))

  const routes = app.route("/health", healthRoutes)

  app.onError((err, ctx) => {
    logger.error({ err: String(err), path: ctx.req.path }, "Unhandled error")

    return fail(ctx)("internalError")
  })

  app.notFound((ctx) => fail(ctx)("notFound"))

  return routes
}

export type AppType = ReturnType<typeof createApp>
