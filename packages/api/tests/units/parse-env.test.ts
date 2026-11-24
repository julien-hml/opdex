import { describe, expect, it } from "vitest"
import { parseEnv } from "../../src/env"

describe("parseEnv", () => {
  it("uses DATABASE_URL when there is no Hyperdrive binding", () => {
    expect(parseEnv({ DATABASE_URL: "postgresql://local/db" })).toEqual({
      DATABASE_URL: "postgresql://local/db",
    })
  })

  it("prefers the Hyperdrive connection string", () => {
    const env = parseEnv({
      DATABASE_URL: "postgresql://local/db",
      HYPERDRIVE: { connectionString: "postgresql://hyperdrive/db" },
    })

    expect(env.DATABASE_URL).toBe("postgresql://hyperdrive/db")
  })

  it("throws when no database is configured", () => {
    expect(() => parseEnv({})).toThrow(/DATABASE_URL/u)
  })

  it("parses a bindings object only once", () => {
    const bindings = { DATABASE_URL: "postgresql://local/db" }

    expect(parseEnv(bindings)).toBe(parseEnv(bindings))
  })
})
