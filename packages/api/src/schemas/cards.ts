import { z } from "zod"
import {
  CARD_LANGUAGES,
  CARD_SORTS,
  CATEGORIES,
  COLORS,
  PRICE_RANGE_KEYS,
  RARITIES,
} from "../lib/cards/constants"

export const cardLanguageSchema = z.enum(CARD_LANGUAGES)

export const languageQuerySchema = z.object({
  lang: cardLanguageSchema.default("en"),
})

export const setCodeParamSchema = z.object({
  code: z.string().min(1).max(32),
})

const optionalFilter = z.string().trim().min(1).max(64).optional()

export const cardSearchQuerySchema = languageQuerySchema.extend({
  q: z.string().trim().max(100).optional(),
  set: optionalFilter,
  color: z.enum(COLORS).optional(),
  category: z.enum(CATEGORIES).optional(),
  rarity: z.enum(RARITIES).optional(),
  price: z.enum(PRICE_RANGE_KEYS).optional(),
  sort: z.enum(CARD_SORTS).default("number"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(60),
})

export const printIdParamSchema = z.object({
  printId: z.uuid(),
})

export const setValueQuerySchema = languageQuerySchema.extend({
  set: z.string().trim().min(1).max(20),
})

export const collectionCardsQuerySchema = languageQuerySchema.extend({
  view: z.enum(["cards", "duplicates", "wanted"]).default("cards"),
})

export const collectionItemParamSchema = printIdParamSchema.extend({
  lang: cardLanguageSchema,
})

export const quantityBodySchema = z.object({
  quantity: z.number().int().min(0).max(999),
})

export const wantedBodySchema = z.object({
  wanted: z.boolean(),
})
