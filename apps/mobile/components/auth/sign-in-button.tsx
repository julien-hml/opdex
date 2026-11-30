import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Text } from "@/components/ui/text"
import { authClient } from "@/lib/auth-client"

// Discord in the system browser; back in the app the session cookie is stored
// And every query refetched with it.
export const SignInButton = () => {
  const queryClient = useQueryClient()
  const [pending, setPending] = useState(false)

  const signIn = async () => {
    setPending(true)

    try {
      await authClient.signIn.social({ provider: "discord", callbackURL: "/" })
      await queryClient.invalidateQueries()
    } finally {
      setPending(false)
    }
  }

  return (
    <Button
      className="bg-[#5865F2] active:bg-[#4752c4]"
      disabled={pending}
      onPress={signIn}
    >
      <Text className="text-white">Sign in with Discord</Text>
    </Button>
  )
}
