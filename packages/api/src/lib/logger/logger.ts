type Level = "debug" | "info" | "warn" | "error"

// Workers Observability indexes JSON written to the console, so a tiny
// Structured logger is all we need (pino relies on Node streams).
const log =
  (level: Level) => (data: Record<string, unknown>, message: string) => {
    // eslint-disable-next-line no-console
    console[level](JSON.stringify({ level, message, ...data }))
  }

export const logger = {
  debug: log("debug"),
  info: log("info"),
  warn: log("warn"),
  error: log("error"),
}
