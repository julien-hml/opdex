import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { api, unwrap } from "@/lib/api"
import {
  type CatalogRefreshScope,
  catalogRefreshView,
} from "@/lib/catalog-refresh-view"
import { catalogRefreshQuery } from "@/lib/queries/admin"

// The admin catalog refresh as the user menu shows it. Mounted with the menu
// Button (not the dropdown), so polling goes on with the dropdown closed and
// Everything is refetched once the refresh ends, to show new sets and prices.
// An outcome is only shown for a refresh this page saw running.
export const useCatalogRefresh = (enabled: boolean) => {
  const queryClient = useQueryClient()
  const router = useRouter()
  const { data } = useQuery({ ...catalogRefreshQuery, enabled })
  const latest = data ?? null
  const [watchedId, setWatchedId] = useState<string | null>(null)
  const watched = latest !== null && latest.id === watchedId

  // Adjusted during render rather than in an effect (React's "storing
  // Information from previous renders").
  if (latest?.status === "running" && latest.id !== watchedId) {
    setWatchedId(latest.id)
  }

  const start = useMutation({
    mutationFn: (scope: CatalogRefreshScope) =>
      unwrap(api.api.admin.refresh.$post({ json: { scope } })),
    onSuccess: (refresh) => {
      queryClient.setQueryData(catalogRefreshQuery.queryKey, refresh)
    },
    // Most likely a refresh started elsewhere (409): show that one.
    onError: () =>
      queryClient.invalidateQueries({
        queryKey: catalogRefreshQuery.queryKey,
      }),
  })

  const succeeded = watched && latest.status === "succeeded"

  useEffect(() => {
    if (succeeded) {
      void queryClient.invalidateQueries()
      void router.invalidate()
    }
  }, [succeeded, queryClient, router])

  return {
    ...catalogRefreshView({
      starting: start.isPending,
      startFailed: start.isError,
      startedScope: start.variables ?? null,
      latest,
      watched,
    }),
    start: (scope: CatalogRefreshScope) => {
      start.mutate(scope)
    },
  }
}
