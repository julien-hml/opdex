import type { CardDetail } from "@opdex/api"
import { router } from "expo-router"
import { Pressable, ScrollView, View } from "react-native"
import { Text } from "@/components/ui/text"
import { RARITY_SHORT } from "@/lib/cards"
import { cn } from "@/lib/utils"
import { CardImage } from "../card-image"

// The other prints of the card (parallels, reprints) in the same language.
export const CardPrints = ({ card }: { card: CardDetail }) => {
  const prints = card.prints.filter((print) => print.localization)

  if (prints.length < 2) {
    return null
  }

  return (
    <View className="gap-2">
      <Text className="font-medium">Prints</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2">
          {prints.map((print) => (
            <Pressable
              key={print.printId}
              className={cn(
                "w-20 gap-1 rounded-md p-0.5",
                print.printId === card.printId && "bg-primary",
              )}
              onPress={() => router.setParams({ printId: print.printId })}
            >
              {print.localization ? (
                <CardImage
                  card={{ ...print.localization, language: card.language }}
                  rounded={4}
                />
              ) : null}
              <Text className="text-center text-xs" numberOfLines={1}>
                {RARITY_SHORT[print.rarity] ?? print.rarity}
                {print.variant ? ` · ${print.variant}` : ""}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  )
}
