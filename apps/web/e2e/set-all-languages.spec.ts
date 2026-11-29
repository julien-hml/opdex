import type { Page } from "@playwright/test"
import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

// One more copy of OP09-001 (base print) in the tab's language.
const addOp09001 = async (page: Page, lang: string) => {
  await gotoHydrated(page, `/sets/OP-09?lang=${lang}`)
  const tile = page
    .locator("li")
    .filter({ has: page.getByRole("link", { name: /^OP09-001 /u }) })
    .first()
  const saved = page.waitForResponse(
    (response) =>
      response.url().includes("/api/collection/prints/") &&
      response.request().method() === "PUT",
  )

  await tile.hover()
  await expect(tile.getByTestId("quantity-increment")).toBeEnabled()
  await tile.getByTestId("quantity-increment").click()
  await saved
}

test.describe("set page: all languages", () => {
  test("sums the collection over every language", async ({ page, signIn }) => {
    await signIn()
    await addOp09001(page, "en")
    await addOp09001(page, "fr")

    await page.getByTestId("card-language-all").click()

    await expect(page).toHaveURL(/lang=all/u)
    // One print owned, in two languages.
    await expect(page.getByTestId("set-panel-owned")).toHaveText("1")
    await expect(page.getByTestId("set-panel-copies")).toHaveText("2")
    await expect(page.getByTestId("set-panel-value")).toBeVisible()
    // Tiles of several languages: no stepper, and no image of the list.
    await expect(page.getByTestId("card-tile").first()).toBeVisible()
    await expect(page.getByTestId("quantity-stepper")).toHaveCount(0)
    await expect(page.getByTestId("list-image-open")).toHaveCount(0)

    // The owned filter counts a print owned in any language.
    await page.getByTestId("ownership-owned").click()
    await expect(page.getByTestId("card-tile")).toHaveCount(1)
  })

  test("a set page shows the collection stats with its value", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await addOp09001(page, "en")

    await expect(page.getByTestId("set-panel-copies")).toHaveText("1")
    await expect(page.getByTestId("set-panel-value")).toHaveText(/€/u)
  })

  test("visitors get no all-languages tab", async ({ page }) => {
    await gotoHydrated(page, "/sets/OP-09?lang=all")
    await expect(page.getByTestId("card-tile").first()).toBeVisible()

    await expect(page.getByTestId("card-language-all")).toHaveCount(0)
  })
})
