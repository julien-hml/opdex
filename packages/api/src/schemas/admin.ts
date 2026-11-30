import { z } from "zod"
import { CATALOG_REFRESH_SCOPES } from "../lib/admin/constants"

export const catalogRefreshBodySchema = z.object({
  scope: z.enum(CATALOG_REFRESH_SCOPES).default("all"),
})
