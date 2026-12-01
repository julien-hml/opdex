import { describe, expect, it } from "vitest"
import { createApp } from "../../src/app"
import { createTestAuth, signIn, testBindings } from "../helpers/auth"
import { db, useTestDb } from "../helpers/db"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u

useTestDb()

describe("auth", () => {
  it("stores users and sessions with uuid ids", async () => {
    const { user, headers } = await signIn(db)
    const session = await createTestAuth(db).api.getSession({ headers })

    expect(user.id).toMatch(UUID)
    expect(session?.session.id).toMatch(UUID)
    expect(session?.user.id).toBe(user.id)
  })

  it("GET /api/me resolves the user from the session cookie", async () => {
    const { user, headers } = await signIn(db)
    const app = createApp({ database: db })

    const response = await app.request("/api/me", { headers }, testBindings)

    expect(await response.json()).toMatchObject({
      result: { id: user.id, email: user.email },
    })
  })

  it("exposes Discord as a social provider", async () => {
    const app = createApp({ database: db })

    const response = await app.request(
      "/api/auth/sign-in/social",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ provider: "discord", callbackURL: "/" }),
      },
      { ...testBindings, DISCORD_CLIENT_ID: "client-id" },
    )
    const body = (await response.json()) as { url: string }

    expect(new URL(body.url).host).toBe("discord.com")
    expect(new URL(body.url).searchParams.get("client_id")).toBe("client-id")
  })

  it("sends previews through the production Discord callback", async () => {
    const app = createApp({ database: db })

    const response = await app.request(
      "/api/auth/sign-in/social",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ provider: "discord", callbackURL: "/" }),
      },
      {
        ...testBindings,
        DISCORD_CLIENT_ID: "client-id",
        BETTER_AUTH_URL: "https://opdex-pr-12.example.workers.dev",
        OAUTH_PROXY_URL: "https://opdex.example.com",
        OAUTH_PROXY_SECRET: "a-proxy-secret-shared-with-production",
      },
    )
    const body = (await response.json()) as { url: string }

    expect(new URL(body.url).searchParams.get("redirect_uri")).toBe(
      "https://opdex.example.com/api/auth/callback/discord",
    )
  })

  it("lets production trust the preview origins (OAuth proxy)", async () => {
    const app = createApp({ database: db })
    const signInFrom = (callbackURL: string) =>
      app.request(
        "/api/auth/sign-in/social",
        {
          method: "POST",
          // Like a browser: the origin check only applies with an Origin.
          headers: {
            "content-type": "application/json",
            origin: new URL(callbackURL).origin,
          },
          body: JSON.stringify({ provider: "discord", callbackURL }),
        },
        {
          ...testBindings,
          DISCORD_CLIENT_ID: "client-id",
          BETTER_AUTH_URL: "https://opdex.example.com",
          TRUSTED_ORIGINS: "https://opdex-pr-*.example.workers.dev",
        },
      )

    expect(
      (await signInFrom("https://opdex-pr-12.example.workers.dev/")).status,
    ).toBe(200)
    expect((await signInFrom("https://evil.example.org/")).status).toBe(403)
  })

  it("trusts the mobile app deep link (expo-origin)", async () => {
    const app = createApp({ database: db })
    const signInFrom = (origin: string) =>
      app.request(
        "/api/auth/sign-in/social",
        {
          method: "POST",
          // Like @better-auth/expo: React Native sends no Origin header.
          headers: {
            "content-type": "application/json",
            "expo-origin": origin,
          },
          body: JSON.stringify({ provider: "discord", callbackURL: origin }),
        },
        { ...testBindings, DISCORD_CLIENT_ID: "client-id" },
      )

    expect((await signInFrom("opdex://")).status).toBe(200)
    expect((await signInFrom("evil://")).status).toBe(403)
  })
})

describe("admin role", () => {
  it("flags users whose role (admin plugin) is admin", async () => {
    const app = createApp({ database: db })
    const admin = await signIn(db, { role: "admin" })
    const member = await signIn(db)

    const me = async (headers: Headers) =>
      (await app.request("/api/me", { headers }, testBindings)).json()

    expect(await me(admin.headers)).toMatchObject({ result: { isAdmin: true } })
    expect(await me(member.headers)).toMatchObject({
      result: { isAdmin: false },
    })
  })

  it("refuses the admin refresh to users who are not admins", async () => {
    const { headers } = await signIn(db)
    const app = createApp({ database: db })

    const response = await app.request(
      "/api/admin/refresh",
      { method: "POST", headers },
      testBindings,
    )

    expect(response.status).toBe(403)
  })
})
