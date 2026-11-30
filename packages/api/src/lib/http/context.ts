import type { Context as HonoContext } from "hono"
import type { ContentfulStatusCode } from "hono/utils/http-status"
import type { Database } from "../../db"
import { ERROR_RESPONSES } from "./constants"

type Meta = Record<string, unknown>

export const send =
  (ctx: HonoContext) =>
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  <TData, TMeta extends Meta = {}>(
    data: TData,
    meta: TMeta = {} as TMeta,
    status?: ContentfulStatusCode,
  ) =>
    ctx.json({ result: data, meta }, status)

export const fail =
  (ctx: HonoContext) =>
  (errorName: keyof typeof ERROR_RESPONSES, message?: string) =>
    ctx.json(
      {
        error: message ?? ERROR_RESPONSES[errorName].message,
        key: ERROR_RESPONSES[errorName].key,
      },
      ERROR_RESPONSES[errorName].code,
    )

// Work that outlives the response, with a database client of its own (the
// Request's one is closed once the response is sent). Failures are logged.
export type Background = (task: (db: Database) => Promise<unknown>) => void

export type Context = {
  db: Database
  background: Background
  send: ReturnType<typeof send>
  fail: ReturnType<typeof fail>
}
