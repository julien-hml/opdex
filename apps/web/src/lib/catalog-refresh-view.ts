export type CatalogRefreshState = "idle" | "running" | "succeeded" | "failed"

// Cards and prices (as the daily cron), or only one of them.
export type CatalogRefreshScope = "all" | "cards" | "prices"

export type CatalogRefreshView = {
  state: CatalogRefreshState
  // The menu entry showing the state; null when idle.
  scope: CatalogRefreshScope | null
}

type Latest = {
  status: "running" | "succeeded" | "failed"
  scope: CatalogRefreshScope
}

// What the admin menu shows: a refresh being started from this page, else the
// Latest one on the server while it runs, else a failed start, else the outcome
// Of a refresh this page saw running (`watched`; an old one stays quiet).
export const catalogRefreshView = ({
  starting,
  startFailed,
  startedScope,
  latest,
  watched,
}: {
  starting: boolean
  startFailed: boolean
  startedScope: CatalogRefreshScope | null
  latest: Latest | null
  watched: boolean
}): CatalogRefreshView => {
  if (starting) {
    return { state: "running", scope: startedScope }
  }

  if (latest?.status === "running") {
    return { state: "running", scope: latest.scope }
  }

  if (startFailed) {
    return { state: "failed", scope: startedScope }
  }

  if (latest && watched) {
    return { state: latest.status, scope: latest.scope }
  }

  return { state: "idle", scope: null }
}
