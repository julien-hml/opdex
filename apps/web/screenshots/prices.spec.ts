import { expect, test } from "../e2e/fixtures"
import { capture, gotoHydrated } from "./helpers"

test.use({ colorScheme: "dark", stubImages: false })

test("card detail with the Cardmarket price", async ({ page }) => {
  await gotoHydrated(page, "/cards?q=OP01-120&lang=en&rarity=SecretRare")
  await page.getByTestId("card-tile").nth(2).click()
  await expect(page.getByTestId("price-trend")).toContainText("€")
  await capture(page, "prices-detail")
})

test("collection value", async ({ page, signIn }) => {
  await signIn("Nami")
  await gotoHydrated(page, "/cards?q=OP01-120&lang=en&rarity=SecretRare")

  for (const index of [0, 1]) {
    // eslint-disable-next-line no-await-in-loop
    await page.getByTestId("card-tile").nth(index).click()
    // eslint-disable-next-line no-await-in-loop
    await page
      .getByTestId("collection-en")
      .getByRole("button", { name: "Add a copy" })
      .click()
    // eslint-disable-next-line no-await-in-loop
    await page.keyboard.press("Escape")
  }

  await gotoHydrated(page, "/collection?lang=en")
  await expect(page.getByTestId("stat-value")).toContainText("€")
  await capture(page, "prices-collection-value")
})
