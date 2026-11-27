import type { Auth } from "../auth"
import type { Env } from "../env"
import type { Context } from "../lib/http/context"

// The subset of an R2 bucket binding the image route uses.
export type CardImageStore = {
  get: (key: string) => Promise<{
    body: ReadableStream
    httpMetadata?: { contentType?: string }
  } | null>
  put: (
    key: string,
    value: ArrayBuffer,
    options: { httpMetadata: { contentType: string } },
  ) => Promise<unknown>
}

// Worker bindings and secrets read by the API (see wrangler.jsonc / .env).
export type ApiBindings = {
  // R2 mirror of the official card images (`pnpm images:mirror`).
  CARD_IMAGES?: CardImageStore
  DATABASE_URL?: string
  HYPERDRIVE?: { connectionString: string }
  BETTER_AUTH_SECRET?: string
  BETTER_AUTH_URL?: string
  TRUSTED_ORIGINS?: string
  DISCORD_CLIENT_ID?: string
  DISCORD_CLIENT_SECRET?: string
  OAUTH_PROXY_URL?: string
  OAUTH_PROXY_SECRET?: string
}

export type AppEnv = {
  Bindings: ApiBindings
  Variables: Context & { env: Env; auth: Auth }
}
