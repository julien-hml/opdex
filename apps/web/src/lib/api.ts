import {
  ApiError,
  createApiClient,
  unwrap,
  unwrapWithMeta,
} from "@opdex/api/client"
import { createIsomorphicFn } from "@tanstack/react-start"

export { ApiError, unwrap, unwrapWithMeta }

// During SSR the Hono app is called in-process (no network hop, same Worker);
// In the browser it is a regular same-origin fetch.
const apiFetch = createIsomorphicFn()
  .server(async (input: RequestInfo | URL, init?: RequestInit) => {
    const { serverFetch } = await import("./api.server")

    return serverFetch(input, init)
  })
  .client((input: RequestInfo | URL, init?: RequestInit) =>
    fetch(input, { credentials: "include", ...init }),
  )

export const api = createApiClient("/", { fetch: apiFetch })
