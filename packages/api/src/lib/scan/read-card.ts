import { z } from "zod"
import { CARD_LANGUAGES, type CardLanguage } from "../cards/constants"
import {
  type ClaudeClient,
  type ScanImage,
  askJson,
  imageBlock,
} from "./claude"

const PROMPT = `This photo should show one One Piece Card Game card.
Read the card number printed at the bottom right, like OP09-001, ST01-012, EB04-033 or P-001 (letters, digits, a dash and three digits; ignore the rarity and any set code after it).
Tell the language of the card text: "en" English, "jp" Japanese, "fr" French.
If there is no card, or the number cannot be read, answer with an empty number.`

const schema = {
  type: "object",
  properties: {
    number: { type: "string" },
    language: { type: "string", enum: [...CARD_LANGUAGES, "unknown"] },
  },
  required: ["number", "language"],
  additionalProperties: false,
}

const answerSchema = z.object({
  number: z.string(),
  language: z.enum([...CARD_LANGUAGES, "unknown"]),
})

const NUMBER = /^(?<prefix>[A-Z]{1,4}\d{0,2})-(?<digits>\d{3})$/u

// "op09 - 001" -> "OP09-001"; null when it is not a card number.
export const normalizeCardNumber = (raw: string) => {
  const compact = raw.toUpperCase().replace(/\s+/gu, "")

  return NUMBER.test(compact) ? compact : null
}

export type CardReading = { number: string; language: CardLanguage | null }

// Step 1: the printed number and the language of the card in the photo.
export const readCard = async (
  client: ClaudeClient,
  photo: ScanImage,
): Promise<CardReading | null> => {
  const answer = answerSchema.safeParse(
    await askJson(
      client,
      [imageBlock(photo), { type: "text", text: PROMPT }],
      schema,
    ),
  )
  const number = answer.success ? normalizeCardNumber(answer.data.number) : null

  if (!answer.success || !number) {
    return null
  }

  const { language } = answer.data

  return { number, language: language === "unknown" ? null : language }
}
