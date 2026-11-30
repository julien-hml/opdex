import { useInfiniteQuery } from "@tanstack/react-query"
import { useDeferredValue, useState } from "react"
import { ActivityIndicator, View } from "react-native"
import { CardGrid } from "@/components/cards/card-grid"
import { LanguageToggle } from "@/components/layout/language-toggle"
import { QueryState } from "@/components/layout/query-state"
import { Input } from "@/components/ui/input"
import { Text } from "@/components/ui/text"
import { useCardLanguage } from "@/hooks/use-card-language"
import { cardSearchQuery } from "@/lib/queries/cards"

// Every card of the language, searched by name or number (OP01-001), loaded
// Page by page while scrolling.
const SearchScreen = () => {
  const { language } = useCardLanguage()
  const [query, setQuery] = useState("")
  const q = useDeferredValue(query.trim())
  const cards = useInfiniteQuery(cardSearchQuery({ lang: language, q }))
  const items = cards.data?.pages.flatMap((page) => page.items) ?? []
  const total = cards.data?.pages[0]?.total

  return (
    <View className="flex-1">
      <View className="gap-2 border-b border-border p-3">
        <Input
          value={query}
          onChangeText={setQuery}
          placeholder="Search a name or OP01-001"
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
          returnKeyType="search"
        />
        <View className="flex-row items-center justify-between">
          <Text variant="muted">
            {typeof total === "number" ? `${total} cards` : " "}
          </Text>
          <LanguageToggle />
        </View>
      </View>
      {cards.data ? (
        <CardGrid
          cards={items}
          onEndReached={() => {
            if (cards.hasNextPage && !cards.isFetchingNextPage) {
              void cards.fetchNextPage()
            }
          }}
          footer={
            cards.isFetchingNextPage ? (
              <ActivityIndicator className="p-4" />
            ) : (
              <View />
            )
          }
          empty={
            <Text className="p-8 text-center text-muted-foreground">
              No card matches “{q}”.
            </Text>
          }
        />
      ) : (
        <QueryState
          isPending={cards.isPending}
          error={cards.error}
          onRetry={() => void cards.refetch()}
        />
      )}
    </View>
  )
}

export default SearchScreen
