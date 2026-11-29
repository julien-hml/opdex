import type { Page } from "@playwright/test"
import { expect, test } from "../e2e/fixtures"
import { capture, gotoHydrated } from "./helpers"

test.use({ stubImages: false })

const PHOTO = {
  name: "card.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  ),
}

// Claude is stubbed: the scan "finds" OP09-001 in French, one copy added.
const scanOp09 = async (page: Page) => {
  const response = await page.request.get("/api/sets/OP-09?lang=fr")
  const { result } = (await response.json()) as {
    result: { cards: { printId: string; officialId: string }[] }
  }
  const { printId } = result.cards.find(
    (card) => card.officialId === "OP09-001",
  )!

  // The copy the real scan would have added.
  await page.request.put(`/api/collection/prints/${printId}/fr`, {
    data: { quantity: 1 },
  })
  await page.route("**/api/scan", (route) =>
    route.fulfill({
      json: {
        result: {
          status: "found",
          number: "OP09-001",
          language: "fr",
          printId,
          certain: true,
          candidates: [printId],
          added: 1,
        },
        meta: {},
      },
    }),
  )
  await page.getByTestId("scan-input").setInputFiles(PHOTO)
  await expect(page.getByTestId("card-detail-name")).toBeVisible()
}

test("scan: the card found and added", async ({ page, signIn }) => {
  await signIn("Zweird")
  await gotoHydrated(page, "/scan")
  await scanOp09(page)
  await capture(page, "scan-result")
})

test("scan: on a phone", async ({ page, signIn }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await signIn("Zweird")
  await gotoHydrated(page, "/scan")
  await capture(page, "scan-mobile")
  await scanOp09(page)
  await page.evaluate(() => window.scrollTo(0, 0))
  await capture(page, "scan-mobile-result")
})

test("scan: auto-add setting in the user menu", async ({ page, signIn }) => {
  await signIn("Zweird")
  await gotoHydrated(page, "/scan")
  await page.getByTestId("user-menu").click()
  await expect(page.getByTestId("auto-add-scans")).toBeVisible()
  await capture(page, "scan-setting")
})
