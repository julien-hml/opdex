import type { CardLanguage } from "../cards/constants"

export type ImageFile = { language: CardLanguage; file: string; key: string }

// Every image the app can ask for, keyed like the R2 mirror and the
// `/api/images/:lang/:file` route ("fr/OP09-001_p1.webp").
export const catalogImageFiles = (
  localizations: { language: CardLanguage; imageUrl: string }[],
): ImageFile[] => {
  const files = new Map<string, ImageFile>()

  for (const { language, imageUrl } of localizations) {
    const file = new URL(imageUrl).pathname.split("/").pop()

    if (file) {
      const key = `${language}/${file}`

      files.set(key, { language, file, key })
    }
  }

  return [...files.values()]
}
