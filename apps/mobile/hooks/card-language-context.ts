import { createContext } from "react"
import type { CardLanguage } from "@/lib/cards"

export type CardLanguageState = {
  language: CardLanguage
  setLanguage: (language: CardLanguage) => void
}

export const CardLanguageContext = createContext<CardLanguageState | null>(null)
