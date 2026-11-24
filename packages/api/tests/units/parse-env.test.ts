import { describe, expect, it } from "vitest"
import { parseEnv } from "../../src/env"

const SECRET = "a-secret-that-is-at-least-32-characters"

describe("parseEnv", () => {
  it("uses DATABASE_URL when there is no Hyperdrive binding", () => {
    expect(
      parseEnv({
        DATABASE_URL: "postgresql://local/db",
        BETTER_AUTH_SECRET: SECRET,
      }),
    ).toMatchObject({ DATABASE_URL: "postgresql://local/db" })
  })

  it("prefers the Hyperdrive connection string", () => {
    const env = parseEnv({
      DATABASE_URL: "postgresql://local/db",
      BETTER_AUTH_SECRET: SECRET,
      HYPERDRIVE: { connectionString: "postgresql://hyperdrive/db" },
    })

    expect(env.DATABASE_URL).toBe("postgresql://hyperdrive/db")
  })

  it("throws when no database is configured", () => {
    expect(() => parseEnv({ BETTER_AUTH_SECRET: SECRET })).toThrow(
      /DATABASE_URL/u,
    )
  })

  it("rejects a short auth secret", () => {
    expect(() =>
      parseEnv({
        DATABASE_URL: "postgresql://local/db",
        BETTER_AUTH_SECRET: "short",
      }),
    ).toThrow(/BETTER_AUTH_SECRET/u)
  })

  it("splits trusted origins", () => {
    const env = parseEnv({
      DATABASE_URL: "postgresql://local/db",
      BETTER_AUTH_SECRET: SECRET,
      TRUSTED_ORIGINS: "https://a.dev, https://b.dev,",
    })

    expect(env.TRUSTED_ORIGINS).toEqual(["https://a.dev", "https://b.dev"])
  })

  it("parses a bindings object only once", () => {
    const bindings = {
      DATABASE_URL: "postgresql://local/db",
      BETTER_AUTH_SECRET: SECRET,
    }

    expect(parseEnv(bindings)).toBe(parseEnv(bindings))
  })
})
