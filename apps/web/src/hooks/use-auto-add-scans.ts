import { useQueryClient } from "@tanstack/react-query"
import { api, unwrap } from "@/lib/api"
import { meQuery } from "@/lib/queries/me"
import { useMe } from "./use-me"

// The "add scanned cards automatically" setting of the signed-in user.
export const useAutoAddScans = () => {
  const me = useMe()
  const queryClient = useQueryClient()

  const setEnabled = async (autoAddScans: boolean) => {
    // Optimistic: the checkbox flips at once, the setting is saved behind.
    queryClient.setQueryData(
      meQuery.queryKey,
      (current) =>
        current && {
          ...current,
          settings: { ...current.settings, autoAddScans },
        },
    )

    try {
      await unwrap(api.api.me.settings.$put({ json: { autoAddScans } }))
    } finally {
      await queryClient.invalidateQueries({ queryKey: meQuery.queryKey })
    }
  }

  return { enabled: me?.settings.autoAddScans ?? true, setEnabled }
}
