import { z } from "zod"

// About 3 MB of image: the web app sends a 1280 px JPEG, far smaller.
const MAX_BASE64_LENGTH = 4_000_000

export const scanBodySchema = z.object({
  image: z
    .string()
    .min(1)
    .max(MAX_BASE64_LENGTH)
    .regex(/^[A-Za-z0-9+/]+={0,2}$/u),
  mediaType: z.enum(["image/jpeg", "image/png", "image/webp"]),
})
