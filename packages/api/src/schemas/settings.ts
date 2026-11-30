import { z } from "zod"
import { cardLanguageSchema } from "./cards"

export const userSettingsBodySchema = z
  .object({
    // Null: card lists follow the interface language.
    cardLanguage: cardLanguageSchema.nullable(),
    autoAddScans: z.boolean(),
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, "No setting given")
