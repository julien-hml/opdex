import { z } from "zod"
import type { ApiBindings } from "./types/http"

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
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
