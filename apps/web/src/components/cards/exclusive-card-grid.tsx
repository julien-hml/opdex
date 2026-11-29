import { useTranslation } from "react-i18next"
import { usePreferences } from "@/hooks/use-preferences"
import { CARD_LANGUAGE_CODES } from "@/lib/cards"
import type { ExclusiveGroup } from "@/lib/set-exclusives"
import { CardGrid } from "./card-grid"

// A set's "exclusive" tab: the prints only some languages have, one titled
// Grid per group of languages ("Only in French", "Only in English and
// French"...).
export const ExclusiveCardGrid = ({
  groups,
  selected,
}: {
  groups: ExclusiveGroup[]
  selected?: string
}) => {
  const { t } = useTranslation()
  const { locale } = usePreferences()
  const list = new Intl.ListFormat(locale, { type: "conjunction" })
  const shown = groups.filter((group) => group.cards.length > 0)

  if (shown.length === 0) {
    return (
      <p
        className="text-muted-foreground py-16 text-center"
        data-testid="exclusives-empty"
      >
        {t(groups.length === 0 ? "cards.noExclusives" : "cards.empty")}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-10 pt-6">
      {shown.map((group) => {
        const key = group.languages.join("-")

        return (
          <section
            key={key}
            aria-labelledby={`exclusive-${key}`}
            data-testid="exclusive-group"
            data-languages={key}
          >
            <h2
              id={`exclusive-${key}`}
              className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1"
            >
              <span className="font-heading text-2xl font-black uppercase italic">
                {group.languages
                  .map((lang) => CARD_LANGUAGE_CODES[lang])
                  .join(" · ")}
              </span>
              <span className="text-muted-foreground text-sm font-semibold">
                {t("cards.onlyIn", {
                  languages: list.format(
                    group.languages.map((lang) => t(`cardLanguages.${lang}`)),
                  ),
                })}
              </span>
              <span className="text-muted-foreground ml-auto text-xs font-bold">
                {t("sets.cardCount", { count: group.cards.length })}
              </span>
            </h2>
            <CardGrid
              cards={group.cards}
              selected={selected}
              // A print of several languages shows one: no stepper.
              controls={group.languages.length === 1}
            />
          </section>
        )
      })}
    </div>
  )
}
