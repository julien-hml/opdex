import { expect, test } from "../e2e/fixtures"
import { capture, gotoHydrated } from "./helpers"

test.use({ stubImages: false })

const refresh = (status: "running" | "succeeded") => ({
  id: "5b0e3c2e-8d3f-4a8e-9a35-6f1c1d1a2b3c",
  status,
  scope: "prices",
  startedBy: null,
  startedAt: new Date().toISOString(),
  finishedAt: status === "running" ? null : new Date().toISOString(),
  result: null,
  error: null,
})

test("admin refresh in the user menu", async ({ page, signIn }) => {
  await page.route("**/api/admin/refresh", (route) =>
    route.fulfill({ json: { result: null, meta: {} } }),
  )
  await signIn("Robin", { role: "admin" })
  await gotoHydrated(page, "/")
  await page.getByTestId("user-menu").click()
  await expect(page.getByTestId("admin-refresh")).toBeVisible()
  await capture(page, "admin-refresh")
})

// A prices refresh started before a reload: still shown running, every entry
// Disabled.
test("admin refresh running after a reload", async ({ page, signIn }) => {
  await page.route("**/api/admin/refresh", (route) =>
    route.fulfill({ json: { result: refresh("running"), meta: {} } }),
  )
  await signIn("Robin", { role: "admin" })
  await gotoHydrated(page, "/")
  await page.getByTestId("user-menu").click()
  await expect(page.getByTestId("admin-refresh-prices")).toHaveText(
    "Refreshing…",
  )
  await capture(page, "admin-refresh-running")
})
