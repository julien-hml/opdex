// The OPdex Worker serving /api: production unless overridden, e.g. a dev
// Server reachable from the phone (EXPO_PUBLIC_API_URL=http://192.168.1.10:3000).
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "https://opdex.zweird.workers.dev"

// Deep link scheme (app.json "scheme"), trusted by the API for sign-in.
export const APP_SCHEME = "opdex"
