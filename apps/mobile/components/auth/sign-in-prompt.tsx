import { View } from "react-native"
import { Text } from "@/components/ui/text"
import { SignInButton } from "./sign-in-button"

export const SignInPrompt = ({ message }: { message: string }) => (
  <View className="flex-1 items-center justify-center gap-4 p-8">
    <Text variant="h4">Your collection</Text>
    <Text className="text-center text-muted-foreground">{message}</Text>
    <SignInButton />
  </View>
)
