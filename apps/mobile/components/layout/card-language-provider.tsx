import { useMutation, useQueryClient } from "@tanstack/react-query"
import { type ReactNode, useState } from "react"
import { CardLanguageContext } from "@/hooks/card-language-context"
import { useMe } from "@/hooks/use-me"
import { api, unwrap } from "@/lib/api"
import type { CardLanguage } from "@/lib/cards"
import { meQuery } from "@/lib/queries/me"

// Signed-in users keep the card language in their settings (shared with the
// Website); visitors only for this session.
export const CardLanguageProvider = ({ children }: { children: ReactNode }) => {
  const me = useMe()
  const queryClient = useQueryClient()
  const [chosen, setChosen] = useState<CardLanguage | null>(null)
  const { mutate: saveSetting } = useMutation({
    mutationFn: (cardLanguage: CardLanguage) =>
      unwrap(api.api.me.settings.$put({ json: { cardLanguage } })),
    onSuccess: (settings) =>
      queryClient.setQueryData(
        meQuery.queryKey,
        (current) => current && { ...current, settings },
      ),
  })

  const language = chosen ?? me?.settings.cardLanguage ?? "en"

  const setLanguage = (next: CardLanguage) => {
    setChosen(next)

    if (me) {
      saveSetting(next)
    }
  }

  return (
    <CardLanguageContext value={{ language, setLanguage }}>
      {children}
    </CardLanguageContext>
  )
}
