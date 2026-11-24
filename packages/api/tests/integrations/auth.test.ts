import { describe, expect, it } from "vitest"
import { createApp } from "../../src/app"
import { createTestAuth, signIn, testBindings } from "../helpers/auth"
import { db, useTestDb } from "../helpers/db"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u

describe("auth", () => {
  useTestDb()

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
})
