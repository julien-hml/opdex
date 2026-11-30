import { useQuery } from "@tanstack/react-query"
import { SectionList, View } from "react-native"
import { LanguageToggle } from "@/components/layout/language-toggle"
import { QueryState } from "@/components/layout/query-state"
import { SetRow } from "@/components/sets/set-row"
import { Text } from "@/components/ui/text"
import { useCardLanguage } from "@/hooks/use-card-language"
import { useMe } from "@/hooks/use-me"
import { groupSets } from "@/lib/group-sets"
import { collectionSummaryQuery } from "@/lib/queries/collection"
import { setsQuery } from "@/lib/queries/sets"

const SetsScreen = () => {
  const { language } = useCardLanguage()
  const me = useMe()
  const sets = useQuery(setsQuery)
  const summary = useQuery({
    ...collectionSummaryQuery(language),
    enabled: Boolean(me),
  })

  if (!sets.data) {
    return (
      <QueryState
        isPending={sets.isPending}
        error={sets.error}
        onRetry={() => void sets.refetch()}
      />
    )
  }

  const ownedIn = (code: string) =>
    summary.data
      ? (summary.data.sets.find((set) => set.code === code)?.owned ?? 0)
      : null

  return (
    <SectionList
      sections={groupSets(sets.data, language)}
      keyExtractor={(set) => set.id}
      ListHeaderComponent={
        <View className="items-center p-3">
          <LanguageToggle />
        </View>
      }
      renderSectionHeader={({ section }) => (
        <Text className="bg-background px-4 pb-1 pt-4 text-xs font-semibold uppercase text-muted-foreground">
          {section.title}
        </Text>
      )}
      renderItem={({ item }) => (
        <SetRow set={item} language={language} owned={ownedIn(item.code)} />
      )}
      stickySectionHeadersEnabled
    />
  )
}

export default SetsScreen
