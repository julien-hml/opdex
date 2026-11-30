import { useMutation, useQueryClient } from "@tanstack/react-query"
import { api, unwrap } from "@/lib/api"

// Admin only: fetches today's Cardmarket prices of one print (every market),
// Then refetches everything, since the price shows in lists and collection
// Values too.
export const useRefreshPrintPrice = (printId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["admin", "print-price", printId],
    mutationFn: () =>
      unwrap(
        api.api.admin.prints[":printId"].prices.$post({ param: { printId } }),
      ),
    onSuccess: () => queryClient.invalidateQueries(),
  })
}
