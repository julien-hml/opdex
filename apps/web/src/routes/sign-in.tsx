import { createFileRoute, redirect } from "@tanstack/react-router"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { DiscordIcon } from "@/components/auth/discord-icon"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { authClient } from "@/lib/auth-client"
import { meQuery } from "@/lib/queries/me"

const SignInPage = () => {
  const { t } = useTranslation()
  const [pending, setPending] = useState(false)

  const signInWithDiscord = async () => {
    setPending(true)
    await authClient.signIn.social({ provider: "discord", callbackURL: "/" })
  }

  return (
    <main className="container mx-auto flex min-h-[calc(100dvh-3.5rem)] items-center justify-center px-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="font-heading text-3xl font-black uppercase italic">
            {t("auth.signInTitle")}
          </CardTitle>
          <CardDescription>{t("auth.signInSubtitle")}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            className="w-full bg-[#5865F2] text-white hover:bg-[#4752c4]"
            size="lg"
            disabled={pending}
            onClick={() => void signInWithDiscord()}
            data-testid="sign-in-discord"
          >
            <DiscordIcon className="size-5" />
            {t("auth.continueWithDiscord")}
          </Button>
        </CardContent>
      </Card>
    </main>
  )
}

export const Route = createFileRoute("/sign-in")({
  beforeLoad: async ({ context }) => {
    if (await context.queryClient.ensureQueryData(meQuery)) {
      throw redirect({ to: "/" })
    }
  },
  component: SignInPage,
})
