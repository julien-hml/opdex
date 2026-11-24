import { createAuth, createDatabase, parseEnv } from "@opdex/api"
import { test as base, expect } from "@playwright/test"
import { testUtils } from "better-auth/plugins"

type Fixtures = {
  // Creates a fresh user + session in the dev database (the one the Worker
  // Uses) and adds the signed session cookie, skipping the Discord OAuth dance.
  signIn: (name?: string) => Promise<{ id: string; name: string }>
}

export const test = base.extend<Fixtures>({
  signIn: async ({ context }, use) => {
    const env = parseEnv({
      DATABASE_URL: process.env.DATABASE_URL,
      BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    })
    const database = createDatabase(env.DATABASE_URL)
    const ctx = await createAuth({
      db: database.db,
      env,
      plugins: [testUtils()],
    }).$context

    await use(async (name = "Nami") => {
      const user = await ctx.test.saveUser(
        ctx.test.createUser({
          name,
          email: `${name.toLowerCase()}-${crypto.randomUUID()}@opdex.test`,
        }),
      )

      const cookies = await ctx.test.getCookies({ userId: user.id })

      // Host-only cookies (`url`, not `domain`), exactly like a real sign-in,
      // So the server's sign-out Set-Cookie clears them.
      await context.addCookies(
        cookies.map(({ name: cookieName, value, httpOnly, sameSite }) => ({
          name: cookieName,
          value,
          httpOnly,
          sameSite,
          url: "http://localhost:3000",
        })),
      )

      return { id: user.id, name: user.name }
    })

    await database.close()
  },
})

export { expect }
