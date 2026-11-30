import { Image } from "expo-image"
import { cardImageUrl } from "@/lib/card-image-url"
import type { CardLanguage } from "@/lib/cards"
import { API_URL } from "@/lib/config"

// Official card scans are 600 × 838.
export const CARD_ASPECT_RATIO = 600 / 838

type CardImageProps = {
  card: { imageUrl: string; language: CardLanguage; name: string | null }
  rounded?: number
}

export const CardImage = ({ card, rounded = 6 }: CardImageProps) => (
  <Image
    source={{ uri: cardImageUrl(API_URL, card) }}
    accessibilityLabel={card.name ?? ""}
    contentFit="cover"
    transition={150}
    recyclingKey={card.imageUrl}
    style={{
      width: "100%",
      aspectRatio: CARD_ASPECT_RATIO,
      borderRadius: rounded,
    }}
  />
)
