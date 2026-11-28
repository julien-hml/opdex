import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

// The real refresh imports from GitHub and Cardmarket: stub the API call.
const REFRESHED = {
  result: {
    cards: { sets: 64, cards: 3016, prints: 5660, localizations: 13_532 },
    prices: { prints: 5660, priced: 4000, pricedAt: "2026-11-28T04:00:00Z" },
  },
  meta: {},
}

test("users who are not admins do not see the refresh", async ({
  page,
  signIn,
}) => {
  await signIn()
  await gotoHydrated(page, "/")
  await page.getByTestId("user-menu").click()

  await expect(page.getByRole("menuitem", { name: "Sign out" })).toBeVisible()
  await expect(page.getByTestId("admin-refresh")).toHaveCount(0)
})

test("admins refresh cards and prices from the user menu", async ({
  page,
  signIn,
}) => {
  let calls = 0

  await page.route("**/api/admin/refresh", async (route) => {
    calls += 1
    await route.fulfill({ json: REFRESHED })
  })
  await signIn("Robin", { role: "admin" })
  await gotoHydrated(page, "/")
  await page.getByTestId("user-menu").click()

  const refresh = page.getByTestId("admin-refresh")

  await expect(refresh).toHaveText("Refresh cards & prices")
  await refresh.click()

  await expect(refresh).toHaveText("Cards & prices refreshed")
  expect(calls).toBe(1)
})
