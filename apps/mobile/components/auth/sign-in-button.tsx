import { useQueryClient } from "@tanstack/react-query"
import Constants, { ExecutionEnvironment } from "expo-constants"
import { useState } from "react"
import { View } from "react-native"
import { Button } from "@/components/ui/button"
import { Text } from "@/components/ui/text"
import { authClient } from "@/lib/auth-client"
import { signInErrorMessage } from "@/lib/sign-in-error"

const IN_EXPO_GO =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient

// Discord in the system browser; back in the app the session cookie is stored
// And every query refetched with it. A refused sign-in says why under the
// Button (the client returns the error instead of throwing it).
export const SignInButton = () => {
  const queryClient = useQueryClient()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const signIn = async () => {
    setPending(true)
    setError(null)

    try {
      const result = await authClient.signIn.social({
        provider: "discord",
        callbackURL: "/",
      })
      setError(signInErrorMessage(result.error, IN_EXPO_GO))
      await queryClient.invalidateQueries()
    } catch (thrown) {
      setError(
        signInErrorMessage(
          thrown instanceof Error ? { message: thrown.message } : {},
          IN_EXPO_GO,
        ),
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <View className="gap-2">
      <Button
        className="bg-[#5865F2] active:bg-[#4752c4]"
        disabled={pending}
        onPress={signIn}
      >
        <Text className="text-white">Sign in with Discord</Text>
      </Button>
      {error ? (
        <Text className="text-center text-sm text-destructive">{error}</Text>
      ) : null}
    </View>
  )
}
