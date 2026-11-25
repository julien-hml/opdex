import { expect, test } from "../e2e/fixtures"
import { capture, gotoHydrated } from "./helpers"

test.use({ stubImages: false })

test("sign-in page", async ({ page }) => {
  await gotoHydrated(page, "/sign-in")
  await expect(page.getByTestId("sign-in-discord")).toBeVisible()
  await capture(page, "auth-sign-in")
})

test("signed-in user menu", async ({ page, signIn }) => {
  await signIn("Nami")
  await gotoHydrated(page, "/")
  await page.getByTestId("user-menu").click()
  await expect(page.getByRole("menuitem", { name: "Sign out" })).toBeVisible()
  await capture(page, "auth-user-menu")
})
