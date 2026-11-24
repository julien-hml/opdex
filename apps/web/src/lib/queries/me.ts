import { queryOptions } from "@tanstack/react-query"
import { api, unwrap } from "@/lib/api"

export const meQuery = queryOptions({
  queryKey: ["me"],
  // A broken session must not take the whole app down: treat it as signed out.
  queryFn: () => unwrap(api.api.me.$get()).catch(() => null),
  staleTime: 5 * 60_000,
})
