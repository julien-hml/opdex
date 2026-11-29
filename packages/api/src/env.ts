import { z } from "zod"
import type { ApiBindings } from "./types/http"

const commaSeparated = z
  .string()
  .default("")
  .transform((value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  )

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET is required"),
  BETTER_AUTH_URL: z.url().default("http://localhost:3000"),
  TRUSTED_ORIGINS: commaSeparated,
  DISCORD_CLIENT_ID: z.string().default(""),
  DISCORD_CLIENT_SECRET: z.string().default(""),
  // Production URL owning the Discord callback: previews sign in through it.
  OAUTH_PROXY_URL: z.url().optional(),
  // Shared by production and previews to encrypt the proxied OAuth data.
  OAUTH_PROXY_SECRET: z.string().min(32).optional(),
  // Card scanner (Claude vision); without it the scanner is unavailable.
  ANTHROPIC_API_KEY: z.string().default(""),
})

export type Env = z.infer<typeof envSchema>

const cache = new WeakMap<ApiBindings, Env>()

// Workers expose bindings per request, so the env is parsed lazily (and only
// Once per bindings object) instead of at module load.
export const parseEnv = (bindings: ApiBindings): Env => {
  const cached = cache.get(bindings)

  if (cached) {
    return cached
  }

  const env = envSchema.parse({
    ...bindings,
    DATABASE_URL:
      bindings.HYPERDRIVE?.connectionString ?? bindings.DATABASE_URL,
  })

  cache.set(bindings, env)

  return env
}
