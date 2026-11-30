import { expo } from "@better-auth/expo"
import { type BetterAuthPlugin, betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { admin, oAuthProxy } from "better-auth/plugins"
import type { Database } from "../db"
import * as schema from "../db/schema/auth"
import type { Env } from "../env"

type CreateAuthOptions<TPlugins extends BetterAuthPlugin[]> = {
  db: Database
  env: Env
  // Extra plugins, e.g. `testUtils()` in tests and e2e setup.
  plugins?: TPlugins
}

// OAuth providers only accept registered redirect URLs, so PR previews send
// The Discord callback to production, which hands the session back to them.
const oAuthProxyPlugins = (env: Env): BetterAuthPlugin[] =>
  env.OAUTH_PROXY_URL
    ? [
        oAuthProxy({
          productionURL: env.OAUTH_PROXY_URL,
          ...(env.OAUTH_PROXY_SECRET ? { secret: env.OAUTH_PROXY_SECRET } : {}),
        }),
      ]
    : []

// Deep link of the mobile app (apps/mobile app.json "scheme"): its Discord
// Sign-in comes back to it. Expo Go (exp://) is trusted in development.
const MOBILE_APP_ORIGIN = "opdex://"

// Mobile sign-in: trusts the app `expo-origin` header (React Native sends no
// Origin) and runs the OAuth flow in the system browser.
const expoPlugin = expo()

// Adds users.role: "admin" unlocks /api/admin (granted by SQL, see
// Docs/deploy.md).
const adminPlugin = admin()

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
    trustedOrigins: [...env.TRUSTED_ORIGINS, MOBILE_APP_ORIGIN],
    database: drizzleAdapter(db, {
      provider: "pg",
      usePlural: true,
      schema,
    }),
    advanced: {
      database: { generateId: "uuid" },
      // Better Auth skips origin checks under test runners: keep them on so
      // Tests exercise the same CSRF / trusted-origin rules as production.
      disableOriginCheck: false,
    },
    socialProviders: {
      discord: {
        clientId: env.DISCORD_CLIENT_ID,
        clientSecret: env.DISCORD_CLIENT_SECRET,
        ...(env.OAUTH_PROXY_URL
          ? { redirectURI: `${env.OAUTH_PROXY_URL}/api/auth/callback/discord` }
          : {}),
      },
    },
    session: {
      // Avoid a DB round-trip on every request: the signed cookie is trusted
      // For 5 minutes before the session row is checked again.
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    plugins: [
      adminPlugin,
      expoPlugin,
      ...plugins,
      ...oAuthProxyPlugins(env),
    ] as [typeof adminPlugin, typeof expoPlugin, ...TPlugins],
  })

export type Auth = ReturnType<typeof createAuth<[]>>

export type AuthUser = Auth["$Infer"]["Session"]["user"]
