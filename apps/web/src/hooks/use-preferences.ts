import { useRouteContext, useRouter } from "@tanstack/react-router"
import { LOCALE_COOKIE, type Locale } from "@/i18n/locales"
import { CARD_LANGUAGE_COOKIE, type CardLanguage } from "@/lib/cards"
import { writeCookie } from "@/lib/cookies"
import { THEME_COOKIE, type Theme, applyTheme } from "@/lib/theme"

export const usePreferences = () => {
  const router = useRouter()
  const { preferences } = useRouteContext({ from: "__root__" })

  const setLocale = async (locale: Locale) => {
    writeCookie(LOCALE_COOKIE, locale)
    await router.invalidate()
  }

  const setTheme = async (theme: Theme) => {
    writeCookie(THEME_COOKIE, theme)
    applyTheme(theme)
    await router.invalidate()
  }

  // Null goes back to following the interface language.
  const setCardLanguage = async (cardLanguage: CardLanguage | null) => {
    writeCookie(CARD_LANGUAGE_COOKIE, cardLanguage ?? "auto")
    await router.invalidate()
  }

  return { ...preferences, setLocale, setTheme, setCardLanguage }
}
