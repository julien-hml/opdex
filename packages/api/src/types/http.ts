import type { Auth } from "../auth"
import type { Env } from "../env"
import type { Context } from "../lib/http/context"

export type ApiBindings = {
  DATABASE_URL?: string
  HYPERDRIVE?: { connectionString: string }
} & Record<string, unknown>

export type AppEnv = {
  Bindings: ApiBindings
  Variables: Context & { env: Env; auth: Auth }
}
