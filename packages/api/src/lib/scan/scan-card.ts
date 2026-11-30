import type { Database } from "../../db"
import type { CardImageStore } from "../../types/http"
import type { CardLanguage } from "../cards/constants"
import { getPrintQuantities } from "../collection/get-quantities"
import { setQuantity } from "../collection/set-quantity"
import { getUserSettings } from "../settings/user-settings"
import type { ClaudeClient, ScanImage } from "./claude"
import { type ScanCandidate, findPrints } from "./find-prints"
import { loadPrintImages } from "./load-print-images"
import { pickPrint } from "./pick-print"
import { readCard } from "./read-card"

type ScanDeps = { claude: ClaudeClient; images?: CardImageStore }

export type ScanResult =
  | { status: "unreadable" }
  | { status: "unknownCard"; number: string }
  | {
      status: "found"
      number: string
      language: CardLanguage
      printId: string
      // False when several prints share the number and the photo could not
      // Tell them apart: the user picks one (nothing is added).
      certain: boolean
      candidates: string[]
      // Copies owned after an automatic add, null when nothing was added.
      added: number | null
    }

const identify = async (
  { claude, images }: ScanDeps,
  photo: ScanImage,
  { language, prints }: { language: CardLanguage; prints: ScanCandidate[] },
) => {
  if (prints.length === 1) {
    return prints[0]
  }

  const printImages = await loadPrintImages(images, language, prints)
  const officialId = printImages
    ? await pickPrint(claude, photo, printImages)
    : null

  return prints.find((print) => print.officialId === officialId) ?? null
}

const addCopy = async (
  db: Database,
  key: { userId: string; printId: string; language: CardLanguage },
) => {
  const owned = await getPrintQuantities(db, key)
  const { quantity } = await setQuantity(db, {
    ...key,
    quantity: (owned[key.language] ?? 0) + 1,
  })

  return quantity
}

// Photo -> number and language -> the print -> one more copy in the
// Collection, unless the user turned automatic adds off.
export const scanCard = async (
  db: Database,
  deps: ScanDeps,
  { userId, photo }: { userId: string; photo: ScanImage },
): Promise<ScanResult> => {
  const reading = await readCard(deps.claude, photo)

  if (!reading) {
    return { status: "unreadable" }
  }

  const found = await findPrints(db, reading)

  if (!found) {
    return { status: "unknownCard", number: reading.number }
  }

  const print = await identify(deps, photo, found)
  const { autoAddScans } = await getUserSettings(db, userId)
  const key = { userId, language: found.language }

  return {
    status: "found",
    number: reading.number,
    language: found.language,
    printId: (print ?? found.prints[0]).printId,
    certain: Boolean(print),
    candidates: found.prints.map((candidate) => candidate.printId),
    added:
      print && autoAddScans
        ? await addCopy(db, { ...key, printId: print.printId })
        : null,
  }
}
