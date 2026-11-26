import { LanguagesIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useCardLanguage } from "@/hooks/use-card-language"
import { usePreferences } from "@/hooks/use-preferences"
import { LOCALES, isLocale } from "@/i18n/locales"
import {
  CARD_LANGUAGES,
  CARD_LANGUAGE_CODES,
  isCardLanguage,
} from "@/lib/cards"

// "auto": the cards follow the interface language.
const AUTO = "auto"

// Interface language, and the card language every list opens on (the
// EN / JP / FR tab picked when the URL has none).
export const LanguageSwitcher = () => {
  const { t } = useTranslation()
  const { locale, setLocale } = usePreferences()
  const { preferred, setPreferred } = useCardLanguage()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            aria-label={t("language.label")}
            data-testid="language-switcher"
          />
        }
      >
        <LanguagesIcon className="size-4" />
        <span className="font-semibold uppercase">{locale}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t("language.interface")}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={locale}
            onValueChange={(value) => {
              if (isLocale(value)) {
                void setLocale(value)
              }
            }}
          >
            {LOCALES.map((option) => (
              <DropdownMenuRadioItem key={option} value={option}>
                {t(`language.${option}`)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t("language.cards")}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={preferred ?? AUTO}
            onValueChange={(value) => {
              void setPreferred(isCardLanguage(value) ? value : null)
            }}
          >
            <DropdownMenuRadioItem
              value={AUTO}
              data-testid="card-language-preference-auto"
            >
              {t("language.cardsAuto")}
            </DropdownMenuRadioItem>
            {CARD_LANGUAGES.map((option) => (
              <DropdownMenuRadioItem
                key={option}
                value={option}
                data-testid={`card-language-preference-${option}`}
              >
                <span className="text-muted-foreground w-5 text-[10px] font-black">
                  {CARD_LANGUAGE_CODES[option]}
                </span>
                <span className="inline-block first-letter:uppercase">
                  {t(`cardLanguages.${option}`)}
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
