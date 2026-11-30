import type { Page } from "@playwright/test"
import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

type Scope = "all" | "cards" | "prices"

// The real refresh imports from GitHub and Cardmarket: stub the API calls.
const refresh = (status: "running" | "succeeded", scope: Scope) => ({
  result: {
    id: "5b0e3c2e-8d3f-4a8e-9a35-6f1c1d1a2b3c",
    status,
    scope,
    startedBy: null,
    startedAt: new Date().toISOString(),
    finishedAt: status === "running" ? null : new Date().toISOString(),
    result: null,
    error: null,
  },
  meta: {},
})

// GET answers `running` (in the scope last started) until `finish()` is
// Called, then `succeeded`.
const stubRefresh = async (
  page: Page,
  { running }: { running?: Scope } = {},
) => {
  const state: { running?: Scope; starts: Scope[] } = { running, starts: [] }

  await page.route("**/api/admin/refresh", async (route) => {
    if (route.request().method() === "POST") {
      const { scope } = route.request().postDataJSON() as { scope: Scope }

      state.starts.push(scope)
      state.running = scope
      await route.fulfill({ status: 202, json: refresh("running", scope) })

      return
    }

    await route.fulfill({
      json: state.running
        ? refresh("running", state.running)
        : { result: null, meta: {} },
    })
  })

  return {
    state,
    finish: () =>
      page.route("**/api/admin/refresh", (route) =>
        route.fulfill({ json: refresh("succeeded", state.running ?? "all") }),
      ),
  }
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
  const { state, finish } = await stubRefresh(page)

  await signIn("Robin", { role: "admin" })
  await gotoHydrated(page, "/")
  await page.getByTestId("user-menu").click()

  const item = page.getByTestId("admin-refresh")

  await expect(item).toHaveText("Refresh cards & prices")
  await item.click()

  await expect(item).toHaveText("Refreshing…")
  await expect(item).toHaveAttribute("aria-disabled", "true")

  await finish()

  await expect(item).toHaveText("Cards & prices refreshed")
  expect(state.starts).toEqual(["all"])
})

test("admins refresh only the prices, the other entries wait", async ({
  page,
  signIn,
}) => {
  const { state, finish } = await stubRefresh(page)

  await signIn("Robin", { role: "admin" })
  await gotoHydrated(page, "/")
  await page.getByTestId("user-menu").click()

  const prices = page.getByTestId("admin-refresh-prices")
  const cards = page.getByTestId("admin-refresh-cards")

  await expect(cards).toHaveText("Refresh cards only")
  await prices.click()

  await expect(prices).toHaveText("Refreshing…")
  await expect(cards).toHaveText("Refresh cards only")
  await expect(cards).toHaveAttribute("aria-disabled", "true")
  await expect(page.getByTestId("admin-refresh")).toHaveAttribute(
    "aria-disabled",
    "true",
  )

  await finish()

  await expect(prices).toHaveText("Prices refreshed")
  await expect(cards).not.toHaveAttribute("aria-disabled", "true")
  expect(state.starts).toEqual(["prices"])
})

test("a running refresh stays shown after a reload", async ({
  page,
  signIn,
}) => {
  await stubRefresh(page, { running: "all" })
  await signIn("Robin", { role: "admin" })
  await gotoHydrated(page, "/")
  // Reload: a new page that never started the refresh itself.
  await gotoHydrated(page, "/")
  await page.getByTestId("user-menu").click()

  const item = page.getByTestId("admin-refresh")

  await expect(item).toHaveText("Refreshing…")
  await expect(item).toHaveAttribute("aria-disabled", "true")
})
