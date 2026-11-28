export type ListImageTheme = "dark" | "light"

export const LIST_IMAGE_SECTIONS = [
  "wanted",
  "duplicates",
  "collection",
] as const

export type ListImageSection = (typeof LIST_IMAGE_SECTIONS)[number]

export type ListImageCard = {
  printId: string
  imageSrc: string
  // Collector number under the card ("019", or "OP09-019" across sets).
  label: string
  // "×2": spare copies (duplicates) or copies owned (collection).
  badge: string | null
}

export type ListImageGroup = {
  // Set code shown above the group when the image spans every set.
  title: string | null
  cards: ListImageCard[]
}

export type ListImageBlock = {
  section: ListImageSection
  title: string
  // "28 cards", "14 duplicates".
  count: string
  groups: ListImageGroup[]
}

export type ListImageContent = {
  theme: ListImageTheme
  kicker: string
  user: { name: string; avatarSrc: string | null }
  // Set code + name, or "All sets".
  scope: string
  language: string
  owned: number
  total: number
  totalLabel: string
  blocks: ListImageBlock[]
  footer: string
  emptyLabel: string
}
