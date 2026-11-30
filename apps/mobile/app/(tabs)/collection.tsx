import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { View } from "react-native"
import { SignInPrompt } from "@/components/auth/sign-in-prompt"
import { CardGrid } from "@/components/cards/card-grid"
import { CollectionStats } from "@/components/collection/collection-stats"
import { LanguageToggle } from "@/components/layout/language-toggle"
import { QueryState } from "@/components/layout/query-state"
import { Segmented } from "@/components/layout/segmented"
import { Text } from "@/components/ui/text"
import { useCardLanguage } from "@/hooks/use-card-language"
import { useMe } from "@/hooks/use-me"
import {
  type CollectionView,
  collectionCardsQuery,
  collectionSummaryQuery,
} from "@/lib/queries/collection"

const VIEWS = [
  { value: "cards", label: "Owned" },
  { value: "duplicates", label: "Duplicates" },
  { value: "wanted", label: "Wanted" },
] as const satisfies readonly { value: CollectionView; label: string }[]

const EMPTY: Record<CollectionView, string> = {
  cards: "No cards yet: open a card and tap + to add it.",
  duplicates: "No duplicates in this language.",
  wanted: "Tap the heart on a card to add it to your wanted list.",
}

const Collection = () => {
  const { language } = useCardLanguage()
  const [view, setView] = useState<CollectionView>("cards")
  const summary = useQuery(collectionSummaryQuery(language))
  const cards = useQuery(collectionCardsQuery(language, view))

  if (!cards.data) {
    return (
      <QueryState
        isPending={cards.isPending}
        error={cards.error}
        onRetry={() => void cards.refetch()}
      />
    )
  }

  return (
    <CardGrid
      cards={cards.data}
      header={
        <View className="gap-3 px-1 pb-2">
          {summary.data ? <CollectionStats summary={summary.data} /> : null}
          <View className="flex-row items-center justify-between">
            <Segmented options={VIEWS} value={view} onChange={setView} />
            <LanguageToggle />
          </View>
        </View>
      }
      empty={
        <Text className="p-8 text-center text-muted-foreground">
          {EMPTY[view]}
        </Text>
      }
    />
  )
}

const CollectionScreen = () => {
  const me = useMe()

  return me ? (
    <Collection />
  ) : (
    <SignInPrompt message="Sign in to track the cards you own, your duplicates and the ones you are looking for." />
  )
}

export default CollectionScreen
