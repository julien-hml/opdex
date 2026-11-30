import { useQueryClient } from "@tanstack/react-query"
import type { ReactNode } from "react"
import { ScrollView, View } from "react-native"
import { SignInButton } from "@/components/auth/sign-in-button"
import { LanguageToggle } from "@/components/layout/language-toggle"
import { ThemePicker } from "@/components/layout/theme-picker"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Text } from "@/components/ui/text"
import { useMe } from "@/hooks/use-me"
import { authClient } from "@/lib/auth-client"
import { API_URL } from "@/lib/config"
import { meQuery } from "@/lib/queries/me"

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <View className="flex-row items-center justify-between py-3">
    <Text>{label}</Text>
    {children}
  </View>
)

const Account = () => {
  const me = useMe()
  const queryClient = useQueryClient()

  const signOut = async () => {
    await authClient.signOut()
    queryClient.setQueryData(meQuery.queryKey, null)
    queryClient.removeQueries({ queryKey: ["collection"] })
  }

  if (!me) {
    return (
      <>
        <Text variant="large">Welcome to OPdex</Text>
        <Text className="text-center text-muted-foreground">
          Sign in with the Discord account you use on the website to see your
          collection.
        </Text>
        <SignInButton />
      </>
    )
  }

  return (
    <>
      <Avatar alt={me.name} className="size-16">
        {me.image ? <AvatarImage source={{ uri: me.image }} /> : null}
        <AvatarFallback>
          <Text>{me.name.slice(0, 1).toUpperCase()}</Text>
        </AvatarFallback>
      </Avatar>
      <Text variant="large">{me.name}</Text>
      <Button variant="outline" onPress={signOut}>
        <Text>Sign out</Text>
      </Button>
    </>
  )
}

const ProfileScreen = () => (
  <ScrollView contentContainerClassName="gap-4 p-4">
    <View className="items-center gap-3 rounded-xl border border-border bg-card p-6">
      <Account />
    </View>
    <View className="rounded-xl border border-border bg-card px-4">
      <Row label="Cards in">
        <LanguageToggle />
      </Row>
      <Separator />
      <Row label="Theme">
        <ThemePicker />
      </Row>
    </View>
    <Text className="text-center text-xs text-muted-foreground">
      {API_URL.replace(/^https?:\/\//u, "")}
    </Text>
  </ScrollView>
)

export default ProfileScreen
