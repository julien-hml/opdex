import i18next from "i18next"
import { initReactI18next } from "react-i18next"
import { DEFAULT_LOCALE, type Locale } from "./locales"
import en from "./locales/en.json"
import fr from "./locales/fr.json"

export const resources = {
  en: { translation: en },
  fr: { translation: fr },
} as const

// A fresh instance per render tree: Workers serve concurrent requests from the
// Same isolate, so a global i18next singleton would leak languages between them.
export const createI18n = (locale: Locale) => {
  const instance = i18next.createInstance()

  void instance.use(initReactI18next).init({
    resources,
    lng: locale,
    fallbackLng: DEFAULT_LOCALE,
    initAsync: false,
    interpolation: { escapeValue: false },
  })

  return instance
}

declare module "i18next" {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface CustomTypeOptions {
    resources: (typeof resources)["en"]
  }
}
