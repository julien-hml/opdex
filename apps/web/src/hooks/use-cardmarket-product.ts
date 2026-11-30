import { useMutation, useQueryClient } from "@tanstack/react-query"
import { api, unwrap } from "@/lib/api"
import type { CardLanguage } from "@/lib/cards"

// Admin only: prices a print, in the market of the language, from the
// Cardmarket product the admin chose (`idProduct`, with its page's link when
// Given), or from the automatic match again (`null`). Then refetches
// Everything, since the price shows in lists and collection values too.
export const useCardmarketProduct = (printId: string, lang: CardLanguage) => {
  const queryClient = useQueryClient()
  const endpoint = api.api.admin.prints[":printId"]["cardmarket-product"]

  return useMutation({
    mutationKey: ["admin", "cardmarket-product", printId, lang],
    mutationFn: (choice: { idProduct: number; url: string } | null) =>
      choice
        ? unwrap(
            endpoint.$put({ param: { printId }, json: { lang, ...choice } }),
          )
        : unwrap(endpoint.$delete({ param: { printId }, query: { lang } })),
    onSuccess: () => queryClient.invalidateQueries(),
  })
}
