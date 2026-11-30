import type { SetSummary } from "@opdex/api"
import { Link } from "expo-router"
import { ChevronRightIcon } from "lucide-react-native"
import { Pressable, View } from "react-native"
import { Icon } from "@/components/ui/icon"
import { Progress } from "@/components/ui/progress"
import { Text } from "@/components/ui/text"
import { type CardLanguage, pickSetName } from "@/lib/cards"

type SetRowProps = {
  set: SetSummary
  language: CardLanguage
  // Distinct prints owned in the language (signed in only).
  owned: number | null
}

export const SetRow = ({ set, language, owned }: SetRowProps) => {
  const total = set.cardCounts[language] ?? 0

  return (
    <Link
      href={{ pathname: "/sets/[code]", params: { code: set.code } }}
      asChild
    >
      <Pressable className="flex-row items-center gap-3 border-b border-border bg-card px-4 py-3 active:bg-accent">
        <View className="w-20">
          <Text
            className="font-mono text-xs font-bold text-primary"
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {set.code}
          </Text>
        </View>
        <View className="flex-1 gap-1">
          <Text numberOfLines={1} className="font-medium">
            {pickSetName(set.names, language) ?? set.code}
          </Text>
          {owned === null ? (
            <Text variant="muted">{total} cards</Text>
          ) : (
            <View className="flex-row items-center gap-2">
              <Progress
                value={total ? (owned / total) * 100 : 0}
                className="h-1.5 flex-1"
              />
              <Text variant="muted">
                {owned}/{total}
              </Text>
            </View>
          )}
        </View>
        <Icon as={ChevronRightIcon} className="text-muted-foreground" />
      </Pressable>
    </Link>
  )
}
