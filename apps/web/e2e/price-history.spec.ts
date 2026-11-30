import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"
import { yearOfPrices } from "./price-history-points"

test.describe("price history", () => {
  test("a first synced day says where the history starts", async ({ page }) => {
    // The e2e database was priced once (db:seed): one day of history.
    await gotoHydrated(page, "/cards?q=OP01-001&lang=en")
    await page.getByTestId("card-tile").first().click()

    await expect(page.getByTestId("price-history")).toContainText(
      "Price history from",
    )
  })

  test("the card detail charts the trend over the year", async ({ page }) => {
    const points = yearOfPrices()

    await page.route("**/api/cards/*/prices?*", (route) =>
      route.fulfill({ json: { result: points, meta: {} } }),
    )
    await gotoHydrated(page, "/cards?q=OP01-001&lang=en")
    await page.getByTestId("card-tile").first().click()

    const chart = page.getByTestId("price-history")

    await expect(chart).toContainText("Trend over the year")
    await expect(chart.locator(".recharts-line-curve")).toBeVisible()
    // The points are also a table for screen readers.
    await expect(chart.locator("table tr")).toHaveCount(points.length)
  })
})
