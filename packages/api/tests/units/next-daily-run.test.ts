import { describe, expect, it } from "vitest"
import { msUntilNextDailyRun } from "../../src/lib/self-host/next-daily-run"

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE

describe("msUntilNextDailyRun", () => {
  it("waits until today's run when it is still ahead", () => {
    expect(
      msUntilNextDailyRun("04:00", new Date("2026-12-19T03:30:00.000Z")),
    ).toBe(30 * MINUTE)
  })

  it("waits until tomorrow once today's run has passed", () => {
    expect(
      msUntilNextDailyRun("04:00", new Date("2026-12-19T05:00:00.000Z")),
    ).toBe(23 * HOUR)
  })

  it("never runs twice at the same instant", () => {
    expect(
      msUntilNextDailyRun("04:00", new Date("2026-12-19T04:00:00.000Z")),
    ).toBe(24 * HOUR)
  })
})
