import { type ClientRequestOptions, hc } from "hono/client"
import type { AppType } from "../app"

// The typed Hono client of the API, shared by the web and mobile apps. Each
// Brings its own fetch (SSR in-process call, cookies, mobile session header).
export const createApiClient = (
  baseUrl: string,
  options?: ClientRequestOptions,
) => hc<AppType>(baseUrl, options)
