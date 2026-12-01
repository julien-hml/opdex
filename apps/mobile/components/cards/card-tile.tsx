import type { CardSummary } from "@opdex/api"
import { Link } from "expo-router"
import { Pressable, View } from "react-native"
import { Badge } from "@/components/ui/badge"
import { Text } from "@/components/ui/text"
import { RARITY_SHORT } from "@/lib/cards"
import { formatEuros } from "@/lib/money"
import { CardImage } from "./card-image"

type CardTileProps = {
  card: CardSummary
  // Copies owned (collection views).
  quantity?: number
}

export const CardTile = ({ card, quantity }: CardTileProps) => (
  <Link
    href={{
      pathname: "/cards/[printId]",
      params: { printId: card.printId, lang: card.language },
    }}
    asChild
  >
    <Pressable
      className="w-1/3 p-1 active:opacity-70"
      accessibilityLabel={`${card.name} ${card.officialId}`}
    >
      <View>
        <CardImage card={card} />
        {quantity ? (
          <Badge className="absolute right-1 top-1 bg-primary px-1.5">
            <Text className="text-xs font-bold">×{quantity}</Text>
          </Badge>
        ) : null}
      </View>
      <Text className="mt-1 text-xs text-muted-foreground" numberOfLines={1}>
        {card.officialId} · {RARITY_SHORT[card.rarity] ?? card.rarity}
      </Text>
      <Text className="text-xs font-semibold" numberOfLines={1}>
        {formatEuros(card.price)}
      </Text>
    </Pressable>
  </Link>
)
