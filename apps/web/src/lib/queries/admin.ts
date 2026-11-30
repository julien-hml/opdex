import { queryOptions } from "@tanstack/react-query"
import { api, unwrap } from "@/lib/api"
import type { CardLanguage } from "@/lib/cards"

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

// Admin only: every Cardmarket product of a print's card number and the one an
// Admin chose in the market of the language. Downloads Cardmarket's catalog on
// The server, so only loaded while the chooser is open.
export const cardmarketProductsQuery = (printId: string, lang: CardLanguage) =>
  queryOptions({
    queryKey: ["admin", "cardmarket-products", printId, lang],
    queryFn: () =>
      unwrap(
        api.api.admin.prints[":printId"]["cardmarket-products"].$get({
          param: { printId },
          query: { lang },
        }),
      ),
    staleTime: 10 * 60_000,
  })
