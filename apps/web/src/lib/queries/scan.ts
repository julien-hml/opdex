import { useMutation, useQueryClient } from "@tanstack/react-query"
import { api, unwrap } from "@/lib/api"
import { resizePhoto } from "@/lib/scan/resize-photo"

// Photo -> the card in it (and one more copy, unless auto-add is off).
export const useScanCard = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["scan"],
    mutationFn: async (file: Blob) =>
      unwrap(api.api.scan.$post({ json: await resizePhoto(file) })),
    onSuccess: async (result) => {
      if (result.status === "found" && result.added !== null) {
        await queryClient.invalidateQueries({ queryKey: ["collection"] })
      }
    },
  })
}
