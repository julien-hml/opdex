import type { AppType } from "@opdex/api"
import { createIsomorphicFn } from "@tanstack/react-start"
import { hc } from "hono/client"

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

export const api = hc<AppType>("/", { fetch: apiFetch })

type JsonResponse = {
  ok: boolean
  status: number
  json: () => Promise<unknown>
}

// Distributes over the client response union: error branches become `never`.
type ResultOf<TResponse> = TResponse extends {
  json: () => Promise<infer TBody>
}
  ? TBody extends { result: infer TResult }
    ? TResult
    : never
  : never

type MetaOf<TResponse> = TResponse extends {
  json: () => Promise<infer TBody>
}
  ? TBody extends { meta: infer TMeta }
    ? TMeta
    : never
  : never

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly key: string,
  ) {
    super(key)
  }
}

// Unwrap the `{ result }` envelope or throw an ApiError (for TanStack Query).
export const unwrap = async <TResponse extends JsonResponse>(
  response: Promise<TResponse>,
) => {
  const res = await response
  const body = (await res.json()) as { result?: unknown; key?: string }

  if (!res.ok) {
    throw new ApiError(res.status, body.key ?? "UNKNOWN")
  }

  return body.result as ResultOf<TResponse>
}

// Same as unwrap, keeping the `meta` (pagination…) next to the result.
export const unwrapWithMeta = async <TResponse extends JsonResponse>(
  response: Promise<TResponse>,
) => {
  const res = await response
  const body = (await res.json()) as {
    result?: unknown
    meta?: unknown
    key?: string
  }

  if (!res.ok) {
    throw new ApiError(res.status, body.key ?? "UNKNOWN")
  }

  return body as { result: ResultOf<TResponse>; meta: MetaOf<TResponse> }
}
