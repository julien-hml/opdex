import { describe, expect, it } from "vitest"
import { catalogRefreshView } from "@/lib/catalog-refresh-view"

const idle = {
  starting: false,
  startFailed: false,
  startedScope: null,
  latest: null,
  watched: false,
}

describe("catalogRefreshView", () => {
  it("shows the refresh being started on its own entry", () => {
    expect(
      catalogRefreshView({ ...idle, starting: true, startedScope: "prices" }),
    ).toEqual({ state: "running", scope: "prices" })
  })

  it("shows a refresh running on the server, even one this page did not start", () => {
    expect(
      catalogRefreshView({
        ...idle,
        latest: { status: "running", scope: "cards" },
      }),
    ).toEqual({ state: "running", scope: "cards" })
  })

  it("shows a failed start on the entry clicked", () => {
    expect(
      catalogRefreshView({
        ...idle,
        startFailed: true,
        startedScope: "cards",
        latest: { status: "succeeded", scope: "all" },
      }),
    ).toEqual({ state: "failed", scope: "cards" })
  })

  it("shows the outcome of a refresh seen running, not of an old one", () => {
    const latest = { status: "succeeded" as const, scope: "prices" as const }

    expect(catalogRefreshView({ ...idle, latest, watched: true })).toEqual({
      state: "succeeded",
      scope: "prices",
    })
    expect(catalogRefreshView({ ...idle, latest })).toEqual({
      state: "idle",
      scope: null,
    })
  })
})
