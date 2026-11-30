import type { CardDetail } from "@opdex/api"
import { View } from "react-native"
import { Text } from "@/components/ui/text"
import { formatEuros } from "@/lib/money"

const Stat = ({ label, cents }: { label: string; cents: number | null }) => (
  <View className="flex-1 items-center gap-0.5">
    <Text variant="muted">{label}</Text>
    <Text className="font-semibold">{formatEuros(cents)}</Text>
  </View>
)

// Cardmarket prices of the print in the market of the language.
export const CardPrice = ({ price }: { price: CardDetail["price"] }) => (
  <View className="gap-2 rounded-lg border border-border bg-card p-3">
    <Text className="font-medium">Cardmarket</Text>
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
