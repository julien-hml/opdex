import { describe, expect, it } from "vitest"
import { parseSelfHostEnv } from "../../src/lib/self-host/parse-self-host-env"

describe("parseSelfHostEnv", () => {
  it("has defaults for a Docker container", () => {
    expect(parseSelfHostEnv({})).toEqual({
      PORT: 3000,
      HOST: "0.0.0.0",
      CARD_IMAGES_DIR: "/data/images",
      MIGRATE_ON_START: true,
      CRON_ENABLED: true,
      CRON_TIME: "04:00",
    })
  })

  it("reads flags and numbers from strings", () => {
    expect(
      parseSelfHostEnv({
        PORT: "8080",
        MIGRATE_ON_START: "false",
        CRON_ENABLED: "",
        CRON_TIME: "23:15",
      }),
    ).toMatchObject({
      PORT: 8080,
      MIGRATE_ON_START: false,
      CRON_ENABLED: true,
      CRON_TIME: "23:15",
    })
  })

  it("rejects an invalid cron time", () => {
    expect(() => parseSelfHostEnv({ CRON_TIME: "4am" })).toThrow(/HH:MM/u)
  })
})
