import { expoClient } from "@better-auth/expo/client"
import { createAuthClient } from "better-auth/react"
import * as SecureStore from "expo-secure-store"
import { API_URL, APP_SCHEME } from "@/lib/config"

// Discord sign-in runs in the system browser and comes back to the app deep
// Link; the session cookie is kept in SecureStore (Keychain / Keystore).
export const authClient = createAuthClient({
  baseURL: API_URL,
  basePath: "/api/auth",
  plugins: [
    expoClient({
      scheme: APP_SCHEME,
      storagePrefix: APP_SCHEME,
      storage: SecureStore,
    }),
  ],
})
