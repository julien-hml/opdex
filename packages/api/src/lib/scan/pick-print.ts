import { z } from "zod"
import {
  type ClaudeClient,
  type ScanImage,
  askJson,
  imageBlock,
} from "./claude"

export type PrintImage = { officialId: string; image: ScanImage }

const PROMPT = `The first image is a photo of a One Piece Card Game card. The next images are the official prints sharing its number, each introduced by its id.
They differ by artwork, frame, foil pattern or stamp. Which print is in the photo? Answer "none" if none of them matches.`

// Step 2, when several prints share the number: which one is in the photo.
export const pickPrint = async (
  client: ClaudeClient,
  photo: ScanImage,
  prints: PrintImage[],
): Promise<string | null> => {
  const ids = prints.map((print) => print.officialId)
  const answer = z.object({ officialId: z.enum([...ids, "none"]) }).safeParse(
    await askJson(
      client,
      [
        imageBlock(photo),
        ...prints.flatMap((print) => [
          { type: "text" as const, text: `Print ${print.officialId}:` },
          imageBlock(print.image),
        ]),
        { type: "text", text: PROMPT },
      ],
      {
        type: "object",
        properties: { officialId: { type: "string", enum: [...ids, "none"] } },
        required: ["officialId"],
        additionalProperties: false,
      },
    ),
  )

  return answer.success && answer.data.officialId !== "none"
    ? answer.data.officialId
    : null
}
