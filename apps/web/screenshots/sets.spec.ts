import { expect, test } from "@playwright/test"
import { capture, gotoHydrated } from "./helpers"

test("sets list", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await gotoHydrated(page, "/sets")
  await expect(page.getByTestId("set-tile").first()).toBeVisible()
  await capture(page, "sets-list")
})

test("set page in English", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await gotoHydrated(page, "/sets/OP-09")
  await expect(page.getByTestId("card-tile").first()).toBeVisible()
  await capture(page, "set-op09-en")
})

test("set page with Japanese cards, French UI, dark", async ({ browser }) => {
  const context = await browser.newContext({
    locale: "fr-FR",
    colorScheme: "dark",
    viewport: { width: 1440, height: 900 },
  })
  const page = await context.newPage()

  await gotoHydrated(page, "/sets/OP-09?lang=jp")
  await expect(page.getByTestId("card-tile").first()).toBeVisible()
  await capture(page, "set-op09-jp-fr-dark")
  await context.close()
})
