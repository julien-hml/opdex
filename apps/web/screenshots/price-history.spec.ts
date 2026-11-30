import { expect, test } from "../e2e/fixtures"
import { yearOfPrices } from "../e2e/price-history-points"
import { capture, gotoHydrated } from "./helpers"

test.use({ stubImages: false })

test("card detail with the price history", async ({ page }) => {
  await page.route("**/api/cards/*/prices?*", (route) =>
    route.fulfill({ json: { result: yearOfPrices(), meta: {} } }),
  )
  await gotoHydrated(page, "/cards?q=OP01-001&lang=en")
  await page.getByTestId("card-tile").nth(1).click()

  const chart = page.getByTestId("price-history")

  await expect(chart.locator(".recharts-line-curve")).toBeVisible()
  // Crosshair and tooltip on a point.
  const box = await chart.locator(".recharts-surface").boundingBox()

  if (box) {
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2)
  }

  await capture(page, "price-history")
})
