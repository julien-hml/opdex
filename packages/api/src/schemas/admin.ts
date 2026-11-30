import { z } from "zod"
import { CATALOG_REFRESH_SCOPES } from "../lib/admin/constants"
import { cardmarketPathOf } from "../lib/prices/cardmarket-path-of"
import { cardLanguageSchema } from "./cards"

export const catalogRefreshBodySchema = z.object({
  scope: z.enum(CATALOG_REFRESH_SCOPES).default("all"),
})

// An admin's choice of a print's Cardmarket product, in the market of `lang`,
// With its page's link when the app cannot tell it (promos).
export const priceOverrideBodySchema = z.object({
  lang: cardLanguageSchema,
  idProduct: z.number().int().positive(),
  url: z
    .string()
    .trim()
    .max(500)
    .refine((url) => url === "" || cardmarketPathOf(url) !== null, {
      message: "Not a Cardmarket product page",
    })
    .default(""),
})
