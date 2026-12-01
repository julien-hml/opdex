import { useQuery } from "@tanstack/react-query"
import { meQuery } from "@/lib/queries/me"

// The signed-in user (with settings), null when signed out or loading.
export const useMe = () => useQuery(meQuery).data ?? null
