import { createAuth, createDatabase, parseEnv } from "@opdex/api"
import { test as base, expect } from "@playwright/test"
import { testUtils } from "better-auth/plugins"

// 1x1 transparent PNG served instead of the official card images.
const BLANK_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
)

type Fixtures = {
  // Card images go through /api/images to the official CDN: stub them so the
  // Suite never depends on (or waits for) a third-party site. Screenshots opt
  // Out with `test.use({ stubImages: false })`.
  stubImages: boolean
  stubCardImages: null

  // Creates a fresh user + session in the dev database (the one the Worker
  // Uses) and adds the signed session cookie, skipping the Discord OAuth dance.
  // `role: "admin"` makes it an admin (Better Auth admin plugin).
  signIn: (
    name?: string,
    options?: { role?: string },
  ) => Promise<{ id: string; name: string }>
}

export const test = base.extend<Fixtures>({
  stubImages: [true, { option: true }],
  stubCardImages: [
    async ({ page, stubImages }, use) => {
      // Local R2 is empty: screenshots can read the images from a deployed
      // Opdex instead (CARD_IMAGES_ORIGIN=https://…).
      const origin = process.env.CARD_IMAGES_ORIGIN

      if (stubImages) {
        await page.route("**/api/images/**", (route) =>
          route.fulfill({ contentType: "image/png", body: BLANK_PNG }),
        )
      } else if (origin) {
        await page.route("**/api/images/**", async (route) =>
          route.fulfill({
            response: await route.fetch({
              url: `${origin}${new URL(route.request().url()).pathname}`,
            }),
          }),
        )
      }

      await use(null)
    },
    { auto: true },
  ],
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

    await use(async (name = "Nami", { role } = {}) => {
      const user = await ctx.test.saveUser(
        ctx.test.createUser({
          name,
          email: `${name.toLowerCase()}-${crypto.randomUUID()}@opdex.test`,
          ...(role ? { role } : {}),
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
