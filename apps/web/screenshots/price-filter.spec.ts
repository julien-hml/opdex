import { expect, test } from "../e2e/fixtures"
import { capture, gotoHydrated } from "./helpers"

test.use({ colorScheme: "dark", stubImages: false })

test("card list filtered by price", async ({ page }) => {
  await gotoHydrated(page, "/cards?lang=en&set=OP-09&price=100-plus")
  await expect(page.getByTestId("card-tile").first()).toBeVisible()
  await page.getByTestId("filter-price").click()
  await expect(page.getByRole("option", { name: "€100 and up" })).toBeVisible()
  await capture(page, "price-filter")
})
