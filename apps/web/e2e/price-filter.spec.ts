import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

// In the fixture price guide, OP01-001_p1 (English) trends at €563.21.
test.describe("price filter", () => {
  test("narrows the card list to a price range", async ({ page }) => {
    await gotoHydrated(page, "/cards?lang=en&set=OP-01")
    await expect(page.getByRole("link", { name: /^OP01-004 /u })).toBeVisible()

    await page.getByTestId("filter-price").click()
    await page.getByRole("option", { name: "€100 and up" }).click()

    await expect(page).toHaveURL(/price=100-plus/u)
    await expect(
      page.getByRole("link", { name: /^OP01-001_p1 /u }),
    ).toBeVisible()
    await expect(page.getByRole("link", { name: /^OP01-004 /u })).toHaveCount(0)
  })

  test("filters a set page in the browser", async ({ page }) => {
    await gotoHydrated(page, "/sets/OP-01?lang=en&price=100-plus")

    await expect(page.getByTestId("filter-price")).toContainText("€100")
    await expect(
      page.getByRole("link", { name: /^OP01-001_p1 /u }),
    ).toBeVisible()
    await expect(page.getByRole("link", { name: /^OP01-004 /u })).toHaveCount(0)
  })
})
