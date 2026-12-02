import { useQuery } from "@tanstack/react-query"
import { Stack, useLocalSearchParams } from "expo-router"
import { useState } from "react"
import { ScrollView, View } from "react-native"
import { CardImage } from "@/components/cards/card-image"
import { CardPrice } from "@/components/cards/detail/card-price"
import { CardPrints } from "@/components/cards/detail/card-prints"
import { CardText } from "@/components/cards/detail/card-text"
import { QuantityStepper } from "@/components/collection/quantity-stepper"
import { LanguagePicker } from "@/components/layout/language-toggle"
import { QueryState } from "@/components/layout/query-state"
import { Text } from "@/components/ui/text"
import { useCardLanguage } from "@/hooks/use-card-language"
import { useMe } from "@/hooks/use-me"
import { type CardLanguage, isCardLanguage } from "@/lib/cards"
import { cardQuery } from "@/lib/queries/cards"

const CardScreen = () => {
  const params = useLocalSearchParams<{ printId: string; lang?: string }>()
  const { language: listLanguage } = useCardLanguage()
  const [language, setLanguage] = useState<CardLanguage>(
    isCardLanguage(params.lang) ? params.lang : listLanguage,
  )
  const me = useMe()
  const card = useQuery(cardQuery(params.printId, language))

  if (!card.data) {
    return (
      <QueryState
        isPending={card.isPending}
        error={card.error}
        onRetry={() => void card.refetch()}
      />
    )
  }

  const { data } = card
  const name = data.localization?.name ?? data.code

  return (
    // Starts under the translucent iOS 26 header (see CardGrid).
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="gap-4 p-4 pb-12"
    >
      <Stack.Screen options={{ title: data.officialId }} />
      <View className="mx-auto w-3/4">
        {data.localization ? (
          <CardImage
            card={{ ...data.localization, language: data.language }}
            rounded={12}
          />
        ) : null}
      </View>
      <View className="items-center gap-2">
        <Text variant="h4" className="text-center">
          {name}
        </Text>
        <Text variant="muted">
          {data.officialId} · {data.rarity} · {data.setCode}
        </Text>
        <LanguagePicker
          value={language}
          onChange={setLanguage}
          available={data.languages}
        />
      </View>
      {me ? <QuantityStepper printId={data.printId} lang={language} /> : null}
      <CardPrice card={data} />
      <CardPrints card={data} />
      <CardText card={data} />
    </ScrollView>
  )
}

export default CardScreen
