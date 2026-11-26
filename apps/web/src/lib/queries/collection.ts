import {
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"
import { api, unwrap } from "@/lib/api"
import type { CardLanguage } from "@/lib/cards"

const COLLECTION = "collection"

export const quantitiesQuery = (lang: CardLanguage) =>
  queryOptions({
    queryKey: [COLLECTION, "quantities", lang],
    queryFn: () =>
      unwrap(api.api.collection.quantities.$get({ query: { lang } })),
  })

export const printQuantitiesQuery = (printId: string) =>
  queryOptions({
    queryKey: [COLLECTION, "print", printId],
    queryFn: () =>
      unwrap(
        api.api.collection.prints[":printId"].$get({ param: { printId } }),
      ),
  })

export const collectionSummaryQuery = (lang: CardLanguage) =>
  queryOptions({
    queryKey: [COLLECTION, "summary", lang],
    queryFn: () => unwrap(api.api.collection.summary.$get({ query: { lang } })),
  })

export const collectionCardsQuery = (lang: CardLanguage, duplicates: boolean) =>
  queryOptions({
    queryKey: [COLLECTION, "cards", lang, duplicates],
    queryFn: () =>
      unwrap(
        api.api.collection.cards.$get({
          query: { lang, duplicates: String(duplicates) },
        }),
      ),
  })

// Returns `change(delta)`: the next quantity is computed synchronously from the
// Cache and shown at once (fast clicks never read a stale value), PUTs of the
// Same print + language are sent in order (mutation scope), and collection
// Queries are refetched once the last one settles.
export const useSetQuantity = ({
  printId,
  lang,
}: {
  printId: string
  lang: CardLanguage
}) => {
  const queryClient = useQueryClient()
  const mutationKey = ["setQuantity", printId, lang]
  const { mutate } = useMutation({
    mutationKey,
    scope: { id: mutationKey.join(":") },
    mutationFn: (quantity: number) =>
      unwrap(
        api.api.collection.prints[":printId"][":lang"].$put({
          param: { printId, lang },
          json: { quantity },
        }),
      ),
    onSettled: async () => {
      if (queryClient.isMutating({ mutationKey }) <= 1) {
        await queryClient.invalidateQueries({ queryKey: [COLLECTION] })
      }
    },
  })

  return (delta: number) => {
    const key = printQuantitiesQuery(printId).queryKey

    // An in-flight fetch must not overwrite the optimistic value.
    void queryClient.cancelQueries({ queryKey: [COLLECTION] })
    // The detail dialog has the print's quantities, a grid tile only the
    // list's (quick add): either one is the current count.
    const owned =
      queryClient.getQueryData(key)?.[lang] ??
      queryClient.getQueryData(quantitiesQuery(lang).queryKey)?.[printId] ??
      0
    const quantity = Math.max(0, owned + delta)

    queryClient.setQueryData(
      key,
      (current) => current && { ...current, [lang]: quantity },
    )
    queryClient.setQueryData(
      quantitiesQuery(lang).queryKey,
      (current) => current && { ...current, [printId]: quantity },
    )
    mutate(quantity)
  }
}
