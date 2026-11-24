import { type BetterAuthPlugin, betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import type { Database } from "../db"
import * as schema from "../db/schema/auth"
import type { Env } from "../env"

type CreateAuthOptions<TPlugins extends BetterAuthPlugin[]> = {
  db: Database
  env: Env
  // Extra plugins, e.g. `testUtils()` in tests and e2e setup.
  plugins?: TPlugins
}

// Built per request on Workers (bindings and the DB client are per request).
export const createAuth = <TPlugins extends BetterAuthPlugin[] = []>({
  db,
  env,
  plugins = [] as unknown as TPlugins,
}: CreateAuthOptions<TPlugins>) =>
  betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    basePath: "/api/auth",
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: env.TRUSTED_ORIGINS,
    database: drizzleAdapter(db, {
      provider: "pg",
      usePlural: true,
      schema,
    }),
    advanced: {
      database: { generateId: "uuid" },
    },
    socialProviders: {
      discord: {
        clientId: env.DISCORD_CLIENT_ID,
        clientSecret: env.DISCORD_CLIENT_SECRET,
      },
    },
    session: {
      // Avoid a DB round-trip on every request: the signed cookie is trusted
      // For 5 minutes before the session row is checked again.
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    plugins,
  })

export type Auth = ReturnType<typeof createAuth<[]>>

export type AuthUser = Auth["$Infer"]["Session"]["user"]
