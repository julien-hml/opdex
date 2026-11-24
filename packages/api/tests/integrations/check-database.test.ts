import { describe, expect, it } from "vitest"
import { createDatabase } from "../../src/db"
import { checkDatabase } from "../../src/lib/health/check-database"
import { db, useTestDb } from "../helpers/db"

describe("checkDatabase", () => {
  useTestDb()

  it("returns true when the database answers", async () => {
    expect(await checkDatabase(db)).toBe(true)
  })

  it("returns false when the database is unreachable", async () => {
    const unreachable = createDatabase(
      "postgresql://nobody:nothing@127.0.0.1:1/none",
    )

    expect(await checkDatabase(unreachable.db)).toBe(false)

    await unreachable.close()
  })
})
