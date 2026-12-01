import { useContext } from "react"
import { CardLanguageContext } from "./card-language-context"

// The EN / JP / FR language card lists and the collection are shown in.
export const useCardLanguage = () => {
  const state = useContext(CardLanguageContext)

  if (!state) {
    throw new Error("useCardLanguage needs a CardLanguageProvider")
  }

  return state
}
