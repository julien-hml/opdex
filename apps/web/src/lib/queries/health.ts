import { queryOptions } from "@tanstack/react-query"
import { api, unwrap } from "@/lib/api"

export const healthQuery = queryOptions({
  queryKey: ["health"],
  queryFn: () => unwrap(api.api.health.$get()),
  retry: false,
})
