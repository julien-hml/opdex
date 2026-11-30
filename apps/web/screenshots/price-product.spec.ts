import { zoroProducts } from "../e2e/cardmarket-products"
import { expect, test } from "../e2e/fixtures"
import { capture, gotoHydrated } from "./helpers"

test.use({ colorScheme: "dark", stubImages: false })

test("admin choosing the Cardmarket product of a print", async ({
  page,
  signIn,
}) => {
  await page.route("**/api/admin/prints/*/cardmarket-products*", (route) =>
    route.fulfill({ json: { result: zoroProducts(), meta: {} } }),
  )
  await signIn("Robin", { role: "admin" })
  await gotoHydrated(page, "/cards?q=OP01-001&lang=jp")
  await page.getByTestId("card-tile").first().click()
  await page.getByTestId("choose-cardmarket-product").click()
  await expect(
    page.getByTestId("cardmarket-product-dialog").getByRole("radio"),
  ).toHaveCount(5)
  await page.getByTestId("cardmarket-product-698917").click()
  await capture(page, "price-product")
})
