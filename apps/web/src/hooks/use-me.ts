import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query"
import { useRouter } from "@tanstack/react-router"
import { authClient } from "@/lib/auth-client"
import { meQuery } from "@/lib/queries/me"

export const useMe = () => useSuspenseQuery(meQuery).data

export const useSignOut = () => {
  const queryClient = useQueryClient()
  const router = useRouter()

  return async () => {
    await authClient.signOut()
    // Keep the observers attached (clear() would orphan them): null the user,
    // Then refetch everything that may depend on the session.
    queryClient.setQueryData(meQuery.queryKey, null)
    await queryClient.invalidateQueries()
    await router.invalidate()
  }
}
