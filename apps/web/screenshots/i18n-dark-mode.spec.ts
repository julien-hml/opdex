import { expect, test } from "@playwright/test"
import { capture, gotoHydrated } from "./helpers"

test("home in English, light theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await gotoHydrated(page, "/")
  await expect(page.getByTestId("api-status")).toHaveText("API online")
  await capture(page, "i18n-en-light")
})

test("home in French, dark theme", async ({ browser }) => {
  const context = await browser.newContext({
    locale: "fr-FR",
    colorScheme: "dark",
    viewport: { width: 1440, height: 900 },
  })
  const page = await context.newPage()

  await gotoHydrated(page, "/")
  await expect(page.getByTestId("api-status")).toHaveText("API en ligne")
  await page.getByTestId("theme-toggle").click()
  await capture(page, "i18n-fr-dark")
  await context.close()
})
