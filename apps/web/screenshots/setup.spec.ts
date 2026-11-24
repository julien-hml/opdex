import { expect, test } from "@playwright/test"
import { capture } from "./helpers"

test("home", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByTestId("api-status")).toHaveText("API online")
  await capture(page, "setup-home")
})
