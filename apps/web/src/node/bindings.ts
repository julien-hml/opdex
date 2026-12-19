import type { ApiBindings } from "@opdex/api"
import { createFileImageStore, parseSelfHostEnv } from "@opdex/api/node"

export const selfHostEnv = parseSelfHostEnv(process.env)

// Self-hosted build (OPDEX_TARGET=node): what the Worker gets from
// `cloudflare:workers` comes from the environment instead, and card images
// From a directory (a volume) rather than R2. One object for the whole
// Process, so the API parses it only once.
export const env: ApiBindings = {
  ...process.env,
  CARD_IMAGES: createFileImageStore(selfHostEnv.CARD_IMAGES_DIR),
}
