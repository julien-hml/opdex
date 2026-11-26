import { type QueryClient, useQueryClient } from "@tanstack/react-query"
import { useSyncExternalStore } from "react"
import { api, unwrap } from "@/lib/api"
import {
  type CardLanguage,
  defaultCardLanguage,
  parseCardLanguage,
} from "@/lib/cards"
import { meQuery } from "@/lib/queries/me"
import { useMe } from "./use-me"
import { usePreferences } from "./use-preferences"

// The card language lists open on (the EN / JP / FR tab when the URL has
// none). Signed-in users keep it in their settings (database, so it follows
// them across devices); visitors in this browser's localStorage. Null follows
// the interface language.

const STORAGE_KEY = "opdex:card-language"

// The stored value as an external store: `storage` events cover other tabs,
// `listeners` this one.
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  window.addEventListener("storage", listener)

  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

const readStored = () => {
  try {
    return parseCardLanguage(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    // Storage disabled (private mode, blocked cookies): no preference.
    return null
  }
}

const writeStored = (cardLanguage: CardLanguage | null) => {
  try {
    if (cardLanguage) {
      window.localStorage.setItem(STORAGE_KEY, cardLanguage)
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // Storage disabled: the choice lasts until the page is left.
  }

  for (const listener of listeners) {
    listener()
  }
}

// For loaders: the server cannot read localStorage, so visitors get the
// interface language there; in the browser this is the same value as the hook.
export const preferredCardLanguage = (queryClient: QueryClient) => {
  const me = queryClient.getQueryData(meQuery.queryKey)

  if (me) {
    return me.settings.cardLanguage
  }

  return typeof window === "undefined" ? null : readStored()
}

export const useCardLanguage = () => {
  const me = useMe()
  const queryClient = useQueryClient()
  const { locale } = usePreferences()
  // Null on the server and during hydration (it has no localStorage), then
  // the stored value: the page renders the interface language first.
  const stored = useSyncExternalStore(subscribe, readStored, () => null)
  const preferred = me ? me.settings.cardLanguage : stored

  const setPreferred = async (cardLanguage: CardLanguage | null) => {
    if (!me) {
      writeStored(cardLanguage)

      return
    }

    // Optimistic: the tab switches at once, the setting is saved behind.
    queryClient.setQueryData(
      meQuery.queryKey,
      (current) =>
        current && {
          ...current,
          settings: { ...current.settings, cardLanguage },
        },
    )

    try {
      await unwrap(api.api.me.settings.$put({ json: { cardLanguage } }))
    } finally {
      await queryClient.invalidateQueries({ queryKey: meQuery.queryKey })
    }
  }

  return {
    preferred,
    // The tab to show when the URL has no ?lang.
    defaultLanguage: defaultCardLanguage({ locale, cardLanguage: preferred }),
    setPreferred,
  }
}
