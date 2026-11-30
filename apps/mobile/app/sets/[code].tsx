import { useQuery } from "@tanstack/react-query"
import { Stack, useLocalSearchParams } from "expo-router"
import { View } from "react-native"
import { CardGrid } from "@/components/cards/card-grid"
import { LanguageToggle } from "@/components/layout/language-toggle"
import { QueryState } from "@/components/layout/query-state"
import { Text } from "@/components/ui/text"
import { useCardLanguage } from "@/hooks/use-card-language"
import { pickSetName } from "@/lib/cards"
import { setQuery } from "@/lib/queries/sets"

const SetScreen = () => {
  const { code } = useLocalSearchParams<{ code: string }>()
  const { language } = useCardLanguage()
  const set = useQuery(setQuery(code, language))

  return (
    <>
      <Stack.Screen
        options={{
          title: set.data
            ? `${code} · ${pickSetName(set.data.names, language) ?? ""}`
            : code,
        }}
      />
      {set.data ? (
        <CardGrid
          cards={set.data.cards}
          header={
            <View className="items-center gap-2 pb-2">
              <LanguageToggle />
            </View>
          }
          empty={
            <Text className="p-8 text-center text-muted-foreground">
              This set has no cards in this language.
            </Text>
          }
        />
      ) : (
        <QueryState
          isPending={set.isPending}
          error={set.error}
          onRetry={() => void set.refetch()}
        />
      )}
    </>
  )
}

export default SetScreen
