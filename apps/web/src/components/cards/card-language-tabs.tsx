import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { useActiveTabInView } from "@/hooks/use-active-tab-in-view"
import {
  CARD_LANGUAGES,
  CARD_LANGUAGE_CODES,
  type CardLanguage,
} from "@/lib/cards"
import { cn } from "@/lib/utils"

type CardLanguageTabsProps = {
  value: CardLanguage | "all" | "exclusive"
  counts?: Partial<Record<CardLanguage, number>>
  // An "All" tab first (a set page, signed in: the collection over every
  // Language).
  withAll?: boolean
  // An "Exclusives" tab last (a set released in several languages: the
  // Prints only some of them have).
  withExclusive?: boolean
}

const tabClass = (active: boolean) =>
  cn(
    "flex shrink-0 items-center gap-2 border-b-2 px-3 py-2 text-sm font-bold whitespace-nowrap transition-colors",
    active
      ? "border-primary text-foreground"
      : "text-muted-foreground hover:text-foreground border-transparent",
  )

// EN / JP / FR switch for the current page, stored in the `lang` search param.
export const CardLanguageTabs = ({
  value,
  counts,
  withAll,
  withExclusive,
}: CardLanguageTabsProps) => {
  const { t } = useTranslation()
  const bar = useActiveTabInView<HTMLElement>(value)
  // The active tab, for the screen readers and the scroll into view.
  const current = (tab: string) =>
    tab === value
      ? ({ "aria-current": "page", "data-active": true } as const)
      : {}

  return (
    // Scrolls sideways when the tabs do not fit (phones, many languages),
    // Scrollbar hidden; the bottom line is a shadow so the scroll area does
    // Not clip the active tab's underline.
    <nav
      ref={bar}
      className="flex gap-1 overflow-x-auto overscroll-x-contain shadow-[inset_0_-1px_0_var(--border)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label={t("cards.language")}
      data-testid="card-language-tabs"
    >
      {withAll ? (
        <Link
          to="."
          search={(prev) => ({ ...prev, lang: "all" }) as never}
          replace
          data-testid="card-language-all"
          className={tabClass(value === "all")}
          {...current("all")}
        >
          {t("cards.allLanguages")}
        </Link>
      ) : null}
      {CARD_LANGUAGES.map((lang) => (
        <Link
          key={lang}
          to="."
          search={(prev) => ({ ...prev, lang })}
          replace
          data-testid={`card-language-${lang}`}
          className={tabClass(lang === value)}
          {...current(lang)}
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
      {withExclusive ? (
        <Link
          to="."
          search={(prev) => ({ ...prev, lang: "exclusive" }) as never}
          replace
          data-testid="card-language-exclusive"
          className={tabClass(value === "exclusive")}
          {...current("exclusive")}
        >
          {t("cards.exclusives")}
        </Link>
      ) : null}
    </nav>
  )
}
