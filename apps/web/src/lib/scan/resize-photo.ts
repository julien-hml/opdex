// Longest side sent to the scanner: enough to read the card number.
const MAX_SIDE = 1280
const QUALITY = 0.85

export type ScanPhoto = { image: string; mediaType: "image/jpeg" }

// A camera photo (often 4000+ px, HEIC on iPhones) -> a small JPEG, base64.
// The browser decodes it, so any format it can display works.
export const resizePhoto = async (file: Blob): Promise<ScanPhoto> => {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")

  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const url = canvas.toDataURL("image/jpeg", QUALITY)

  return { image: url.slice(url.indexOf(",") + 1), mediaType: "image/jpeg" }
}
