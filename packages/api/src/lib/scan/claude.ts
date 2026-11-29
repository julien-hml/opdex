/* eslint-disable camelcase -- Anthropic API field names */
import Anthropic from "@anthropic-ai/sdk"

// The part of the Anthropic client the scanner uses (tests pass a fake).
export type ClaudeClient = {
  beta: { messages: Pick<Anthropic["beta"]["messages"], "create"> }
}

export type ScanImage = {
  data: string
  mediaType: "image/jpeg" | "image/png" | "image/webp"
}

export type Content = Anthropic.Beta.BetaContentBlockParam[]

const MODEL = "claude-opus-5-5"

export const createClaude = (apiKey: string): ClaudeClient | null =>
  apiKey ? new Anthropic({ apiKey }) : null

export const imageBlock = ({
  data,
  mediaType,
}: ScanImage): Anthropic.Beta.BetaImageBlockParam => ({
  type: "image",
  source: { type: "base64", media_type: mediaType, data },
})

// One question about images, answered as JSON matching `schema`. Null when
// Claude declines (even after the server-side fallback) or sends no text.
export const askJson = async (
  client: ClaudeClient,
  content: Content,
  schema: Record<string, unknown>,
): Promise<unknown> => {
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    // Reading a printed number and matching artwork: low effort is enough.
    output_config: {
      effort: "low",
      format: { type: "json_schema", schema },
    },
    messages: [{ role: "user", content }],
  })

  if (response.stop_reason === "refusal") {
    return null
  }

  const text = response.content.find((block) => block.type === "text")

  return text?.type === "text" ? JSON.parse(text.text) : null
}
