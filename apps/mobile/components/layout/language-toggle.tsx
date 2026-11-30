import { useCardLanguage } from "@/hooks/use-card-language"
import {
  CARD_LANGUAGES,
  CARD_LANGUAGE_LABELS,
  type CardLanguage,
} from "@/lib/cards"
import { Segmented } from "./segmented"

type LanguagePickerProps = {
  value: CardLanguage
  onChange: (language: CardLanguage) => void
  // Only these can be picked (a card not released in all three languages).
  available?: readonly CardLanguage[]
}

export const LanguagePicker = ({
  value,
  onChange,
  available = CARD_LANGUAGES,
}: LanguagePickerProps) => (
  <Segmented
    options={CARD_LANGUAGES.map((lang) => ({
      value: lang,
      label: CARD_LANGUAGE_LABELS[lang],
      disabled: !available.includes(lang),
    }))}
    value={value}
    onChange={onChange}
  />
)

// EN / JP / FR: the language every list and the collection are shown in.
export const LanguageToggle = () => {
  const { language, setLanguage } = useCardLanguage()

  return <LanguagePicker value={language} onChange={setLanguage} />
}
