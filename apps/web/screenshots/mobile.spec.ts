import { expect, test } from "../e2e/fixtures"
import { capture, gotoHydrated } from "./helpers"

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  colorScheme: "dark",
  locale: "fr-FR",
  stubImages: false,
})

test("mobile: set page and menu", async ({ page }) => {
  await gotoHydrated(page, "/sets/OP-09?lang=fr")
  await capture(page, "mobile-set")

  await page.getByTestId("nav-menu").click()
  await expect(page.getByRole("link", { name: "Extensions" })).toBeVisible()
  await capture(page, "mobile-menu")
})

test("mobile: card detail", async ({ page }) => {
  await gotoHydrated(page, "/sets/OP-09?lang=fr")
  await page.getByTestId("card-tile").first().click()
  await expect(page.getByTestId("card-detail-image")).toBeVisible()
  await capture(page, "mobile-card-detail")
})
