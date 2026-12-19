import {
  createApp,
  createDatabase,
  parseEnv,
  runDailyRefresh,
} from "@opdex/api"
import {
  isCatalogEmpty,
  logger,
  migrateDatabase,
  scheduleDaily,
} from "@opdex/api/node"
import handler from "@tanstack/react-start/server-entry"
import { resolve } from "node:path"
import { serve } from "srvx"
import { staticMiddleware } from "srvx/static"
import { env, selfHostEnv } from "./node/bindings"

// Server entry of the self-hosted build (OPDEX_TARGET=node, docs/self-host.md):
// The Worker's routing (src/server.ts) with Node stand-ins for Cloudflare:
// Env vars for bindings, a directory for R2, a timer for the Cron Trigger.
// Started by `node start.mjs`.
const api = createApp()

// Node keeps running after the response: just report failures.
const ctx = {
  waitUntil: (promise: Promise<unknown>) => {
    promise.catch((err: unknown) => {
      logger.error({ err: String(err) }, "Background task failed")
    })
  },
  passThroughOnException: () => null,
  props: {},
}

const fetch = (request: Request) => {
  const { pathname } = new URL(request.url)

  if (pathname === "/api" || pathname.startsWith("/api/")) {
    return api.fetch(request, env, ctx)
  }

  return handler.fetch(request)
}

export default { fetch }

// The Worker's cron syncs prices only (the card import needs more subrequests
// Than the free plan allows): with no such limit here, it does both.
const refreshCatalog = () => runDailyRefresh(env, "all")

export const start = async () => {
  const { DATABASE_URL } = parseEnv(env)
  // The build output: dist/server/server.node.js -> dist/
  const dist = resolve(import.meta.dirname, "..")

  if (selfHostEnv.MIGRATE_ON_START) {
    logger.info({}, "Migrating database...")
    await migrateDatabase(
      DATABASE_URL,
      selfHostEnv.MIGRATIONS_DIR ?? resolve(dist, "drizzle"),
    )
  }

  if (selfHostEnv.CRON_ENABLED) {
    scheduleDaily(selfHostEnv.CRON_TIME, refreshCatalog)

    // A fresh install has no cards: import them now rather than tomorrow.
    const database = createDatabase(DATABASE_URL)

    if (await isCatalogEmpty(database.db)) {
      logger.info({}, "Empty catalog: importing cards and prices")
      ctx.waitUntil(refreshCatalog())
    }

    await database.close()
  }

  const server = serve({
    port: selfHostEnv.PORT,
    hostname: selfHostEnv.HOST,
    silent: true,
    middleware: [staticMiddleware({ dir: resolve(dist, "client") })],
    fetch,
  })

  await server.ready()
  logger.info({ url: server.url }, "Listening")

  const stop = () => {
    void server.close().then(() => process.exit(0))
  }

  process.once("SIGTERM", stop)
  process.once("SIGINT", stop)
}
