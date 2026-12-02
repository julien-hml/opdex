import type { CardDetail } from "@opdex/api"
import * as WebBrowser from "expo-web-browser"
import { ExternalLinkIcon } from "lucide-react-native"
import { View } from "react-native"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"
import { Text } from "@/components/ui/text"
import { cardmarketUrl } from "@/lib/cardmarket-url"
import { formatEuros } from "@/lib/money"

const Stat = ({ label, cents }: { label: string; cents: number | null }) => (
  <View className="flex-1 items-center gap-0.5">
    <Text variant="muted">{label}</Text>
    <Text className="font-semibold">{formatEuros(cents)}</Text>
  </View>
)

// Cardmarket prices of the print in the market of the language, and its
// Cardmarket page in the in-app browser.
export const CardPrice = ({ card }: { card: CardDetail }) => {
  const { price } = card
  const url = cardmarketUrl({
    code: card.code,
    language: card.language,
    path: price?.cardmarketPath ?? null,
  })

  return (
    <View className="gap-2 rounded-lg border border-border bg-card p-3">
      <View className="flex-row items-center justify-between">
        <Text className="font-medium">Cardmarket</Text>
        <Button
          variant="ghost"
          size="sm"
          accessibilityRole="link"
          onPress={() => void WebBrowser.openBrowserAsync(url)}
        >
          <Text>View offers</Text>
          <Icon as={ExternalLinkIcon} size={14} />
        </Button>
      </View>
      {price ? (
        <View className="flex-row">
          <Stat label="Trend" cents={price.trend} />
          <Stat label="From" cents={price.low} />
          <Stat label="30-day avg" cents={price.avg30} />
        </View>
      ) : (
        <Text variant="muted">Not priced yet.</Text>
      )}
    </View>
  )
}
