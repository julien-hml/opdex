import { expect, test } from "../e2e/fixtures"
import { capture, gotoHydrated } from "./helpers"

test.use({ stubImages: false })

test("card list sorted by price", async ({ page }) => {
  await gotoHydrated(page, "/cards?lang=en&set=OP-01&sort=price-desc")
  await expect(page.getByTestId("card-tile").first()).toBeVisible()
  await page.getByTestId("card-sort").click()
  await expect(
    page.getByRole("option", { name: "Price: high to low" }),
  ).toBeVisible()
  await capture(page, "card-sort")
})
