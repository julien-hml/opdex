import { createApp } from "@opdex/api"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { env } from "cloudflare:workers"

let app: ReturnType<typeof createApp> | null = null

const INTERNAL_ORIGIN = "http://opdex.internal"

// Forward the incoming cookies so SSR requests are authenticated as the user.
export const serverFetch = (input: RequestInfo | URL, init?: RequestInit) => {
  app ??= createApp()

  const url =
    typeof input === "string" && input.startsWith("/")
      ? `${INTERNAL_ORIGIN}${input}`
      : input
  const request = new Request(url, init)
  const cookie = getRequestHeaders().get("cookie")

  if (cookie) {
    request.headers.set("cookie", cookie)
  }

  return app.fetch(request, env)
}
