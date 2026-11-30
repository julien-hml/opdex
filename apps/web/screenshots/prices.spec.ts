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

// Needs the full catalog: a reprint priced from its own set's expansion.
test("reprint priced from the set reprinting it", async ({ page }) => {
  await gotoHydrated(page, "/sets/EB-05?lang=en")
  await page.getByRole("link", { name: /^OP01-016_p10 /u }).click()
  await expect(page.getByTestId("price-trend")).toContainText("€")
  await capture(page, "prices-reprint")
})

test("admin refresh of one card price", async ({ page, signIn }) => {
  await signIn("Robin", { role: "admin" })
  await gotoHydrated(page, "/cards?q=OP01-001&lang=en")
  await page.getByTestId("card-tile").first().click()
  await expect(page.getByTestId("price-trend")).toContainText("€")
  await page.getByTestId("refresh-price").hover()
  await capture(page, "prices-admin-refresh")
})
