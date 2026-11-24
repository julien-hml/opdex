import { createIsomorphicFn } from "@tanstack/react-start"
import { getRequestHeader } from "@tanstack/react-start/server"
import { LOCALE_COOKIE, type Locale, resolveLocale } from "@/i18n/locales"
import { readCookie } from "./cookies"
import { THEME_COOKIE, type Theme, parseTheme } from "./theme"

export type Preferences = {
  locale: Locale
  theme: Theme
}

// Read on the server from the request, in the browser from document.cookie and
// The <html lang> rendered by the server (no server round-trip on navigation).
export const getPreferences = createIsomorphicFn()
  .server((): Preferences => {
    const cookies = getRequestHeader("cookie") ?? ""

    return {
      locale: resolveLocale(
        readCookie(cookies, LOCALE_COOKIE),
        getRequestHeader("accept-language") ?? null,
      ),
      theme: parseTheme(readCookie(cookies, THEME_COOKIE)),
    }
  })
  .client((): Preferences => ({
    locale: resolveLocale(
      readCookie(document.cookie, LOCALE_COOKIE),
      document.documentElement.lang,
    ),
    theme: parseTheme(readCookie(document.cookie, THEME_COOKIE)),
  }))
