import { z } from "zod"
import { cardLanguageSchema } from "./cards"

export const userSettingsBodySchema = z.object({
  // Null: card lists follow the interface language.
  cardLanguage: cardLanguageSchema.nullable(),
})
