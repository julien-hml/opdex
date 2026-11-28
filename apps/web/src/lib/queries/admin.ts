import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "@tanstack/react-router"
import { api, unwrap } from "@/lib/api"

// Admin only: re-imports the card catalog and Cardmarket prices (a few
// Seconds), then refetches everything so new sets and prices show up at once.
export const useRefreshCatalog = () => {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationKey: ["admin", "refresh"],
    mutationFn: () => unwrap(api.api.admin.refresh.$post()),
    onSuccess: async () => {
      await queryClient.invalidateQueries()
      await router.invalidate()
    },
  })
}
