import { createMiddleware } from "hono/factory"
import { createAuth } from "./auth"
import { type Database, createDatabase } from "./db"
import { parseEnv } from "./env"
import { type Background, fail, send } from "./lib/http/context"
import { factory } from "./lib/http/factory"
import { logger } from "./lib/logger/logger"
import { adminRoutes } from "./routes/admin"
import { cardsRoutes } from "./routes/cards"
import { collectionRoutes } from "./routes/collection"
import { healthRoutes } from "./routes/health"
import { imagesRoutes } from "./routes/images"
import { meRoutes } from "./routes/me"
import { setsRoutes } from "./routes/sets"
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

const logFailure = (err: unknown) => {
  logger.error({ err: String(err) }, "Background task failed")
}

// In Workers the task gets its own client and runs past the response
// (waitUntil). With an injected database (tests, Node) it shares it.
const background =
  (
    { database }: CreateAppOptions,
    url: string,
    executionCtx: () => { waitUntil: (promise: Promise<unknown>) => void },
  ): Background =>
  (task) => {
    if (database) {
      void task(database).catch(logFailure)

      return
    }

    const own = createDatabase(url)

    executionCtx().waitUntil(
      task(own.db)
        .catch(logFailure)
        .finally(() => own.close()),
    )
  }

const contextMiddleware = ({ database }: CreateAppOptions) =>
  createMiddleware<AppEnv>(async (ctx, next) => {
    const env = parseEnv(ctx.env)
    const perRequest = database ? null : createDatabase(env.DATABASE_URL)

    const db = database ?? perRequest!.db

    ctx.set("env", env)
    ctx.set("db", db)
    ctx.set(
      "background",
      background({ database }, env.DATABASE_URL, () => ctx.executionCtx),
    )
    ctx.set("auth", createAuth({ db, env }))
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

  app.on(["GET", "POST"], "/auth/*", ({ req, var: { auth } }) =>
    auth.handler(req.raw),
  )

  const routes = app
    .route("/health", healthRoutes)
    .route("/me", meRoutes)
    .route("/sets", setsRoutes)
    .route("/cards", cardsRoutes)
    .route("/collection", collectionRoutes)
    .route("/images", imagesRoutes)
    .route("/admin", adminRoutes)

  app.onError((err, ctx) => {
    logger.error(
      {
        err: String(err),
        cause: err.cause instanceof Error ? err.cause.message : null,
        path: ctx.req.path,
      },
      "Unhandled error",
    )

    return fail(ctx)("internalError")
  })

  app.notFound((ctx) => fail(ctx)("notFound"))

  return routes
}

export type AppType = ReturnType<typeof createApp>
