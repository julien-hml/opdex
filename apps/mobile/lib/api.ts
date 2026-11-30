import { createApiClient, unwrap, unwrapWithMeta } from "@opdex/api/client"
import { Platform } from "react-native"
import { authClient } from "@/lib/auth-client"
import { API_URL } from "@/lib/config"

export { unwrap, unwrapWithMeta }

const isWeb = Platform.OS === "web"

// Native apps have no cookie jar: the session stored by the Better Auth Expo
// Plugin (SecureStore) is sent as a Cookie header. The web build relies on
// The browser cookies instead.
const sessionHeaders = async (): Promise<Record<string, string>> => {
  const cookie = isWeb ? "" : await authClient.getCookie()

  return cookie ? { cookie } : {}
}

export const api = createApiClient(API_URL, {
  headers: sessionHeaders,
  init: { credentials: isWeb ? "include" : "omit" },
})
