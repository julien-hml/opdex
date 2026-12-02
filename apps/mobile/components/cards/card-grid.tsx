import type { CardSummary } from "@opdex/api"
import type { ReactElement } from "react"
import { FlatList } from "react-native"
import { CardTile } from "./card-tile"

type CardGridProps = {
  cards: (CardSummary & { quantity?: number })[]
  header?: ReactElement
  empty?: ReactElement
  onEndReached?: () => void
  footer?: ReactElement
}

export const CardGrid = ({
  cards,
  header,
  empty,
  onEndReached,
  footer,
}: CardGridProps) => (
  // On iOS 26 the stack header is translucent and lies over the screen: the
  // Automatic inset starts the list under it instead of behind it.
  <FlatList
    contentInsetAdjustmentBehavior="automatic"
    data={cards}
    keyExtractor={(card) => `${card.printId}:${card.language}`}
    numColumns={3}
    renderItem={({ item }) => <CardTile card={item} quantity={item.quantity} />}
    ListHeaderComponent={header}
    ListEmptyComponent={empty}
    ListFooterComponent={footer}
    onEndReached={onEndReached}
    onEndReachedThreshold={0.5}
    contentContainerClassName="p-2 pb-8"
    keyboardDismissMode="on-drag"
  />
)
