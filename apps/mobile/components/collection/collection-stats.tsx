import { View } from "react-native"
import { Text } from "@/components/ui/text"
import { formatEuros } from "@/lib/money"

type CollectionStatsProps = {
  summary: { unique: number; copies: number; value: number; wanted: number }
}

const Stat = ({ label, value }: { label: string; value: string }) => (
  <View className="flex-1 items-center gap-0.5 rounded-lg border border-border bg-card px-1 py-2">
    <Text className="text-base font-bold">{value}</Text>
    <Text className="text-xs text-muted-foreground">{label}</Text>
  </View>
)

export const CollectionStats = ({ summary }: CollectionStatsProps) => (
  <View className="flex-row gap-2">
    <Stat label="Cards" value={String(summary.unique)} />
    <Stat label="Copies" value={String(summary.copies)} />
    <Stat label="Value" value={formatEuros(summary.value)} />
    <Stat label="Wanted" value={String(summary.wanted)} />
  </View>
)
