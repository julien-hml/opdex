import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import {
  CARD_LANGUAGES,
  CARD_LANGUAGE_CODES,
  type CardLanguage,
} from "@/lib/cards"
import { cn } from "@/lib/utils"

type CardLanguageTabsProps = {
  value: CardLanguage
  counts?: Partial<Record<CardLanguage, number>>
}

// EN / JP / FR switch for the current page, stored in the `lang` search param.
export const CardLanguageTabs = ({ value, counts }: CardLanguageTabsProps) => {
  const { t } = useTranslation()

  return (
    <nav className="flex gap-1 border-b" aria-label={t("cards.language")}>
      {CARD_LANGUAGES.map((lang) => (
        <Link
          key={lang}
          to="."
          search={(prev) => ({ ...prev, lang })}
          replace
          data-testid={`card-language-${lang}`}
          className={cn(
            "-mb-px flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-bold transition-colors",
            lang === value
              ? "border-primary text-foreground"
              : "text-muted-foreground hover:text-foreground border-transparent",
          )}
        >
          {/* Phones show the code alone: the full names do not fit. */}
          <span className="text-xs font-black sm:text-muted-foreground sm:text-[10px]">
            {CARD_LANGUAGE_CODES[lang]}
          </span>
          <span className="hidden sm:inline">{t(`cardLanguages.${lang}`)}</span>
          {counts ? (
            <span className="bg-muted rounded px-1.5 text-xs tabular-nums">
              {counts[lang] ?? 0}
            </span>
          ) : null}
        </Link>
      ))}
    </nav>
  )
}
