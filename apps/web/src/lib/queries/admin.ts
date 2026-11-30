import { queryOptions } from "@tanstack/react-query"
import { api, unwrap } from "@/lib/api"

const POLL_MS = 2000

// Admin only: the latest catalog refresh (card import + Cardmarket prices),
// Polled while it runs. Kept on the server, so a refresh started before a
// Reload, in another tab or by the daily cron is still seen as running.
export const catalogRefreshQuery = queryOptions({
  queryKey: ["admin", "refresh"],
  queryFn: () => unwrap(api.api.admin.refresh.$get()),
  refetchInterval: (query) =>
    query.state.data?.status === "running" ? POLL_MS : false,
})
