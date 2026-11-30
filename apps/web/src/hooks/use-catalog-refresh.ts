import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { api, unwrap } from "@/lib/api"
import { catalogRefreshQuery } from "@/lib/queries/admin"

export type CatalogRefreshState = "idle" | "running" | "succeeded" | "failed"

// The admin catalog refresh as the user menu shows it. Mounted with the menu
// Button (not the dropdown), so polling goes on with the dropdown closed and
// Everything is refetched once the refresh ends, to show new sets and prices.
// An outcome is only shown for a refresh this page saw running.
export const useCatalogRefresh = (enabled: boolean) => {
  const queryClient = useQueryClient()
  const router = useRouter()
  const { data } = useQuery({ ...catalogRefreshQuery, enabled })
  const [watchedId, setWatchedId] = useState<string | null>(null)
  const status = data?.status
  const runningId = data?.status === "running" ? data.id : null
  const watched = watchedId !== null && data?.id === watchedId

  // Adjusted during render rather than in an effect (React's "storing
  // Information from previous renders").
  if (runningId !== null && runningId !== watchedId) {
    setWatchedId(runningId)
  }

  const start = useMutation({
    mutationFn: () => unwrap(api.api.admin.refresh.$post()),
    onSuccess: (refresh) => {
      queryClient.setQueryData(catalogRefreshQuery.queryKey, refresh)
    },
    // Most likely a refresh started elsewhere (409): show that one.
    onError: () =>
      queryClient.invalidateQueries({
        queryKey: catalogRefreshQuery.queryKey,
      }),
  })

  useEffect(() => {
    if (watched && status === "succeeded") {
      void queryClient.invalidateQueries()
      void router.invalidate()
    }
  }, [watched, status, queryClient, router])

  const state = ((): CatalogRefreshState => {
    if (start.isPending || status === "running") {
      return "running"
    }

    if (start.isError) {
      return "failed"
    }

    if (watched && (status === "succeeded" || status === "failed")) {
      return status
    }

    return "idle"
  })()

  return {
    state,
    start: () => {
      start.mutate()
    },
  }
}
