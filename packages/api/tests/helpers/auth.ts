import { testUtils } from "better-auth/plugins"
import { createAuth } from "../../src/auth"
import type { Database } from "../../src/db"
import { parseEnv } from "../../src/env"

export const TEST_SECRET = "test-secret-that-is-at-least-32-characters-long"

export const testBindings = {
  DATABASE_URL: process.env.DATABASE_URL_TEST,
  BETTER_AUTH_SECRET: TEST_SECRET,
}

// Real Better Auth wired to the test DB, plus `ctx.test` helpers to create
// Users and signed session cookies without going through Discord.
export const createTestAuth = (db: Database) =>
  createAuth({ db, env: parseEnv(testBindings), plugins: [testUtils()] })

export const signIn = async (
  db: Database,
  overrides: { role?: string } = {},
) => {
  const ctx = await createTestAuth(db).$context
  const user = await ctx.test.saveUser(ctx.test.createUser(overrides))
  const { headers } = await ctx.test.login({ userId: user.id })

  return { user, headers }
}
