import { ActivityIndicator, View } from "react-native"
import { Button } from "@/components/ui/button"
import { Text } from "@/components/ui/text"

type QueryStateProps = {
  isPending: boolean
  error: Error | null
  onRetry: () => void
}

// Spinner while the first page loads, a retry button when it failed.
export const QueryState = ({ isPending, error, onRetry }: QueryStateProps) => {
  if (isPending) {
    return (
      <View className="flex-1 items-center justify-center p-8">
        <ActivityIndicator />
      </View>
    )
  }

  if (!error) {
    return null
  }

  return (
    <View className="flex-1 items-center justify-center gap-4 p-8">
      <Text className="text-center text-muted-foreground">
        Could not reach OPdex. Check your connection.
      </Text>
      <Button variant="outline" onPress={onRetry}>
        <Text>Try again</Text>
      </Button>
    </View>
  )
}
