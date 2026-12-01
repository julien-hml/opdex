import { useQuery } from "@tanstack/react-query"
import { HeartIcon, MinusIcon, PlusIcon } from "lucide-react-native"
import { View } from "react-native"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"
import { Text } from "@/components/ui/text"
import { CARD_LANGUAGE_LABELS, type CardLanguage } from "@/lib/cards"
import {
  printQuantitiesQuery,
  useSetQuantity,
  useToggleWanted,
  wantedQuery,
} from "@/lib/queries/collection"
import { cn } from "@/lib/utils"

type QuantityStepperProps = { printId: string; lang: CardLanguage }

// Copies owned of the print in the language, and its wanted heart.
export const QuantityStepper = ({ printId, lang }: QuantityStepperProps) => {
  const quantities = useQuery(printQuantitiesQuery(printId))
  const wanted = useQuery(wantedQuery(lang))
  const change = useSetQuantity({ printId, lang })
  const toggleWanted = useToggleWanted({ printId, lang })
  const quantity = quantities.data?.[lang] ?? 0
  const isWanted = wanted.data?.includes(printId) ?? false

  return (
    <View className="flex-row items-center justify-between rounded-lg border border-border bg-card p-3">
      <View>
        <Text className="font-medium">In my collection</Text>
        <Text variant="muted">{CARD_LANGUAGE_LABELS[lang]} copies</Text>
      </View>
      <View className="flex-row items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onPress={toggleWanted}
          aria-label={isWanted ? "Remove from wanted" : "Add to wanted"}
        >
          <Icon
            as={HeartIcon}
            size={20}
            className={cn(
              isWanted ? "fill-primary text-primary" : "text-muted-foreground",
            )}
          />
        </Button>
        <Button
          variant="outline"
          size="icon"
          disabled={quantity === 0 || !quantities.data}
          onPress={() => change(-1)}
          aria-label="Remove a copy"
        >
          <Icon as={MinusIcon} size={18} />
        </Button>
        <Text className="w-8 text-center text-lg font-bold">{quantity}</Text>
        <Button
          size="icon"
          disabled={!quantities.data}
          onPress={() => change(1)}
          aria-label="Add a copy"
        >
          <Icon as={PlusIcon} size={18} />
        </Button>
      </View>
    </View>
  )
}
