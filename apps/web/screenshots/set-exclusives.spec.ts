import { expect, test } from "../e2e/fixtures"
import { capture, gotoHydrated } from "./helpers"

test.use({ stubImages: false })

test("set page: prints only some languages have", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await gotoHydrated(page, "/sets/OP-13?lang=exclusive")
  await expect(page.getByTestId("exclusive-group").first()).toBeVisible()
  await capture(page, "set-exclusives")
})
