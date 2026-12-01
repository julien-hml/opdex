import type { SetSummary } from "@opdex/api"
import { type CardLanguage, SET_KIND_LABELS } from "@/lib/cards"

export type SetSection = { title: string; data: SetSummary[] }

// Sets released in the language, in sections by kind (boosters first, the
// API order), newest first inside a section.
export const groupSets = (
  sets: SetSummary[],
  language: CardLanguage,
): SetSection[] => {
  const sections = new Map<SetSummary["kind"], SetSummary[]>()

  for (const set of sets) {
    if (set.cardCounts[language]) {
      sections.set(set.kind, [...(sections.get(set.kind) ?? []), set])
    }
  }

  return [...sections].map(([kind, data]) => ({
    title: SET_KIND_LABELS[kind],
    data: [...data].reverse(),
  }))
}
