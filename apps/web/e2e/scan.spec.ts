import type { Page } from "@playwright/test"
import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

// A real (tiny) PNG: the page decodes and re-encodes it before sending.
const PHOTO = {
  name: "card.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  ),
}

type SetCard = { printId: string; officialId: string }

const printsOf = async (page: Page, officialIds: string[]) => {
  const response = await page.request.get("/api/sets/OP-09?lang=en")
  const { result } = (await response.json()) as {
    result: { cards: SetCard[] }
  }

  return officialIds.map(
    (id) => result.cards.find((card) => card.officialId === id)!.printId,
  )
}

// The scanner calls Claude: the browser gets a canned answer instead, and
// The request it sent is kept.
const answerScan = async (page: Page, result: Record<string, unknown>) => {
  const sent: { image: string; mediaType: string }[] = []

  await page.route("**/api/scan", async (route) => {
    sent.push(route.request().postDataJSON() as (typeof sent)[number])
    await route.fulfill({ json: { result, meta: {} } })
  })

  return sent
}

const found = (printId: string, extra: Record<string, unknown> = {}) => ({
  status: "found",
  number: "OP09-001",
  language: "en",
  printId,
  certain: true,
  candidates: [printId],
  added: 1,
  ...extra,
})

test.describe("card scanner", () => {
  test("shows the card added, with its price and set", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/scan")
    const [printId] = await printsOf(page, ["OP09-001"])
    const sent = await answerScan(page, found(printId))

    await page.getByTestId("scan-input").setInputFiles(PHOTO)

    await expect(page.getByTestId("scan-added")).toContainText("1 copy")
    await expect(page.getByTestId("card-detail-name")).toBeVisible()
    await expect(page.getByTestId("card-price")).toBeVisible()
    await expect(page).toHaveURL(new RegExp(`card=${printId}`, "u"))
    // Re-encoded as a JPEG before upload.
    expect(sent[0].mediaType).toBe("image/jpeg")
    expect(sent[0].image.length).toBeGreaterThan(0)
  })

  test("asks which print when several share the number", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/scan")
    const [base, parallel] = await printsOf(page, ["OP09-001", "OP09-001_p1"])

    await answerScan(
      page,
      found(base, {
        certain: false,
        candidates: [base, parallel],
        added: null,
      }),
    )
    await page.getByTestId("scan-input").setInputFiles(PHOTO)

    await expect(page.getByTestId("scan-not-added")).toContainText(
      "Several prints share OP09-001",
    )
    await page.getByTestId("scan-add").click()
    await expect(page.getByTestId("scan-add")).toContainText("Added")
    await expect(page.getByTestId("quantity-en")).toHaveText("1")
  })

  test("explains a photo without a readable card", async ({ page, signIn }) => {
    await signIn()
    await gotoHydrated(page, "/scan")
    await answerScan(page, { status: "unreadable" })

    await page.getByTestId("scan-input").setInputFiles(PHOTO)

    await expect(page.getByTestId("scan-message")).toContainText(
      "No card number could be read",
    )
  })

  test("automatic adds can be turned off in the user menu", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/scan")
    await page.getByTestId("user-menu").click()
    await expect(page.getByTestId("auto-add-scans")).toHaveAttribute(
      "aria-checked",
      "true",
    )

    const saved = page.waitForResponse("**/api/me/settings")

    await page.getByTestId("auto-add-scans").click()
    await saved
    await gotoHydrated(page, "/scan")
    await page.getByTestId("user-menu").click()
    await expect(page.getByTestId("auto-add-scans")).toHaveAttribute(
      "aria-checked",
      "false",
    )
    await page.keyboard.press("Escape")

    const [printId] = await printsOf(page, ["OP09-001"])

    await answerScan(page, found(printId, { added: null }))
    await page.getByTestId("scan-input").setInputFiles(PHOTO)
    await expect(page.getByTestId("scan-not-added")).toContainText(
      "Automatic adds are off",
    )
  })

  test("is for signed-in users", async ({ page }) => {
    await gotoHydrated(page, "/")
    await expect(page.locator('a[href="/scan"]')).toHaveCount(0)

    await gotoHydrated(page, "/scan")
    await expect(page).toHaveURL(/\/sign-in$/u)
  })
})
