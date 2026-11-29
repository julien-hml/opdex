import { useTranslation } from "react-i18next"
import type { useSetPage } from "@/hooks/use-set-page"
import { ExclusiveCardGrid } from "./exclusive-card-grid"
import { FilteredCardGrid } from "./filtered-card-grid"

// The tab's tiles: the exclusive prints by language, the set's cards, or why
// There are none.
export const SetCards = ({
  page,
  selected,
}: {
  page: ReturnType<typeof useSetPage>
  selected?: string
}) => {
  const { t } = useTranslation()

  if (page.exclusive) {
    return <ExclusiveCardGrid groups={page.exclusives} selected={selected} />
  }

  if (page.setCards.length === 0) {
    return (
      <p
        className="text-muted-foreground py-16 text-center"
        data-testid="set-empty"
      >
        {t("sets.notReleased", { language: t(`cardLanguages.${page.lang}`) })}
      </p>
    )
  }

  return (
    <FilteredCardGrid
      cards={page.cards}
      selected={selected}
      // Tiles of several languages: the copies are set in the detail.
      controls={!page.all}
    />
  )
}
