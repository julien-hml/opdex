import { z } from "zod"
import { CARD_LANGUAGES } from "../lib/cards/constants"

export const cardLanguageSchema = z.enum(CARD_LANGUAGES)

export const languageQuerySchema = z.object({
  lang: cardLanguageSchema.default("en"),
})

export const setCodeParamSchema = z.object({
  code: z.string().min(1).max(32),
})
