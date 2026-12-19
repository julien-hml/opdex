import { z } from "zod"

const flag = (fallback: boolean) =>
  z
    .enum(["true", "false", ""])
    .optional()
    .transform((value) => (value ? value === "true" : fallback))

const selfHostEnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  HOST: z.string().default("0.0.0.0"),
  // Card images cache (a volume): copied from the official sites on first use.
  CARD_IMAGES_DIR: z.string().default("/data/images"),
  // Drizzle migrations (packages/api/drizzle); next to the build by default.
  MIGRATIONS_DIR: z.string().optional(),
  MIGRATE_ON_START: flag(true),
  // Daily card import + Cardmarket prices, in UTC (the Worker's cron time).
  CRON_ENABLED: flag(true),
  CRON_TIME: z
    .string()
    .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/u, "CRON_TIME must be HH:MM")
    .default("04:00"),
})

export type SelfHostEnv = z.infer<typeof selfHostEnvSchema>

// Settings of the self-hosted Node server only (docs/self-host.md): the API's
// Own settings are read by parseEnv, as on Workers.
export const parseSelfHostEnv = (
  source: Record<string, string | undefined>,
): SelfHostEnv => selfHostEnvSchema.parse(source)
