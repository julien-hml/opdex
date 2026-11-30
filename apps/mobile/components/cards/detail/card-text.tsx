import type { CardDetail } from "@opdex/api"
import { View } from "react-native"
import { Text } from "@/components/ui/text"

const statLine = (card: CardDetail) =>
  [
    card.category,
    card.colors.join("/"),
    card.cost === null ? null : `Cost ${card.cost}`,
    card.power === null ? null : `Power ${card.power}`,
    card.counter === null ? null : `Counter ${card.counter}`,
  ]
    .filter(Boolean)
    .join(" · ")

// Gameplay stats, types, effect and trigger of the print in its language.
export const CardText = ({ card }: { card: CardDetail }) => {
  const { localization } = card

  return (
    <View className="gap-2 rounded-lg border border-border bg-card p-3">
      <Text variant="muted">{statLine(card)}</Text>
      {localization?.types.length ? (
        <Text className="text-sm italic">{localization.types.join(" / ")}</Text>
      ) : null}
      {localization?.effect ? (
        <Text className="text-sm leading-5">{localization.effect}</Text>
      ) : null}
      {localization?.trigger ? (
        <Text className="text-sm leading-5">
          <Text className="text-sm font-bold">Trigger </Text>
          {localization.trigger}
        </Text>
      ) : null}
    </View>
  )
}
