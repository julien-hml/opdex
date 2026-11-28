import { expect, test } from "../e2e/fixtures"
import { capture, gotoHydrated } from "./helpers"

test.use({ stubImages: false })

test("admin refresh in the user menu", async ({ page, signIn }) => {
  await page.route("**/api/admin/refresh", (route) =>
    route.fulfill({
      json: {
        result: {
          cards: { sets: 64, cards: 3016, prints: 5660, localizations: 13_532 },
          prices: { prints: 5660, priced: 4000, pricedAt: new Date() },
        },
        meta: {},
      },
    }),
  )
  await signIn("Robin", { role: "admin" })
  await gotoHydrated(page, "/")
  await page.getByTestId("user-menu").click()
  await expect(page.getByTestId("admin-refresh")).toBeVisible()
  await capture(page, "admin-refresh")

  await page.getByTestId("admin-refresh").click()
  await expect(page.getByTestId("admin-refresh")).toHaveText(
    "Cards & prices refreshed",
  )
  await capture(page, "admin-refreshed")
})
