import { describe, expect, it } from "vitest"
import { catalogImageFiles } from "../../src/lib/images/catalog-image-files"
import { imageContentType } from "../../src/lib/images/image-content-type"

describe("catalog image files", () => {
  it("keys each image by language and file, once", () => {
    const files = catalogImageFiles([
      {
        language: "fr",
        imageUrl:
          "https://fr.onepiece-cardgame.com/images/cardlist/card/OP09-001_p1.webp?v",
      },
      {
        language: "fr",
        imageUrl:
          "https://fr.onepiece-cardgame.com/images/cardlist/card/OP09-001_p1.webp",
      },
      {
        language: "en",
        imageUrl:
          "https://en.onepiece-cardgame.com/images/cardlist/card/OP09-001_p1.png",
      },
    ])

    expect(files).toEqual([
      { language: "fr", file: "OP09-001_p1.webp", key: "fr/OP09-001_p1.webp" },
      { language: "en", file: "OP09-001_p1.png", key: "en/OP09-001_p1.png" },
    ])
  })

  it("guesses the content type from the extension", () => {
    expect(imageContentType("OP09-001.webp")).toBe("image/webp")
    expect(imageContentType("OP09-001.PNG")).toBe("image/png")
    expect(imageContentType("OP09-001.jpg")).toBe("image/jpeg")
  })
})
