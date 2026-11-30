import type { Page } from "@playwright/test"
import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

// The real refresh imports from GitHub and Cardmarket: stub the API calls.
const refresh = (status: "running" | "succeeded") => ({
  result: {
    id: "5b0e3c2e-8d3f-4a8e-9a35-6f1c1d1a2b3c",
    status,
    startedBy: null,
    startedAt: new Date().toISOString(),
    finishedAt: status === "running" ? null : new Date().toISOString(),
    result: null,
    error: null,
  },
  meta: {},
})

// GET answers `running` until `finish()` is called, then `succeeded`.
const stubRefresh = async (page: Page, { running = false } = {}) => {
  const state = { running, starts: 0 }

  await page.route("**/api/admin/refresh", async (route) => {
    if (route.request().method() === "POST") {
      state.starts += 1
      state.running = true
      await route.fulfill({ status: 202, json: refresh("running") })

      return
    }

    await route.fulfill({
      json: state.running ? refresh("running") : { result: null, meta: {} },
    })
  })

  return {
    state,
    finish: () =>
      page.route("**/api/admin/refresh", (route) =>
        route.fulfill({ json: refresh("succeeded") }),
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
  expect(state.starts).toBe(1)
})

test("a running refresh stays shown after a reload", async ({
  page,
  signIn,
}) => {
  await stubRefresh(page, { running: true })
  await signIn("Robin", { role: "admin" })
  await gotoHydrated(page, "/")
  // Reload: a new page that never started the refresh itself.
  await gotoHydrated(page, "/")
  await page.getByTestId("user-menu").click()

  const item = page.getByTestId("admin-refresh")

  await expect(item).toHaveText("Refreshing…")
  await expect(item).toHaveAttribute("aria-disabled", "true")
})
