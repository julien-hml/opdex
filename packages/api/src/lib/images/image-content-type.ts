const TYPES: Record<string, string> = {
  png: "image/png",
  webp: "image/webp",
  jpg: "image/jpeg",
}

export const imageContentType = (file: string) =>
  TYPES[file.split(".").pop()?.toLowerCase() ?? ""] ?? "image/png"
