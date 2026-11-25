import { createApp, syncCardmarketPrices } from "@opdex/api"
import handler from "@tanstack/react-start/server-entry"

const api = createApp()

// Single Worker: `/api/*` is served by the Hono app, everything else by
// TanStack Start (SSR + server functions).
export default {
  fetch(request, env, ctx) {
    const { pathname } = new URL(request.url)

    if (pathname === "/api" || pathname.startsWith("/api/")) {
      return api.fetch(request, env, ctx)
    }

    return handler.fetch(request)
  },

  // Cron Trigger (wrangler.jsonc): daily Cardmarket price refresh.
  scheduled(...[, env, ctx]) {
    ctx.waitUntil(syncCardmarketPrices(env))
  },
} satisfies ExportedHandler<Env>
