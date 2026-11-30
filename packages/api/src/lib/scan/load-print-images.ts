import type { CardImageStore } from "../../types/http"
import type { CardLanguage } from "../cards/constants"
import { imageContentType } from "../images/image-content-type"
import type { ScanImage } from "./claude"
import type { ScanCandidate } from "./find-prints"
import type { PrintImage } from "./pick-print"

// More prints than this is not worth sending: the user picks instead.
export const MAX_COMPARED_PRINTS = 12

const CHUNK = 0x80_00

export const toBase64 = (bytes: Uint8Array) => {
  let binary = ""

  for (let start = 0; start < bytes.length; start += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(start, start + CHUNK))
  }

  return btoa(binary)
}

const loadImage = async (
  store: CardImageStore,
  key: string,
): Promise<ScanImage | null> => {
  const object = await store.get(key)

  if (!object) {
    return null
  }

  const bytes = new Uint8Array(await new Response(object.body).arrayBuffer())

  return {
    data: toBase64(bytes),
    mediaType: imageContentType(key) as ScanImage["mediaType"],
  }
}

// The R2 mirror's image of every print, or null if one is missing (empty
// Local bucket) or there are too many to compare.
export const loadPrintImages = async (
  store: CardImageStore | undefined,
  language: CardLanguage,
  prints: ScanCandidate[],
): Promise<PrintImage[] | null> => {
  if (!store || prints.length > MAX_COMPARED_PRINTS) {
    return null
  }

  const images = await Promise.all(
    prints.map((print) =>
      loadImage(
        store,
        `${language}/${new URL(print.imageUrl).pathname.split("/").pop()}`,
      ),
    ),
  )

  return images.every(Boolean)
    ? prints.map((print, index) => ({
        officialId: print.officialId,
        image: images[index]!,
      }))
    : null
}
