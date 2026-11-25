import { expect, test } from "@playwright/test"
import { capture, gotoHydrated } from "./helpers"

test("card list with filters", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await gotoHydrated(page, "/cards?set=OP-09&rarity=SuperRare")
  await expect(page.getByTestId("card-tile").first()).toBeVisible()
  await capture(page, "cards-list")
})

test("card hover: tilt, glare and foil", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await gotoHydrated(page, "/cards?set=OP-09&rarity=SuperRare")
  const tile = page.getByTestId("card-tile").nth(1)
  const box = (await tile.boundingBox())!

  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.2)
  await page.waitForTimeout(500)
  await page.screenshot({
    path: "../../docs/screenshots/cards-hover.png",
    clip: {
      x: box.x - 40,
      y: box.y - 40,
      width: box.width + 80,
      height: box.height + 80,
    },
  })
})

test("card detail", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await gotoHydrated(page, "/sets/OP-09?lang=en")
  await page.getByTestId("card-tile").first().click()
  await expect(page.getByTestId("card-detail-image")).toBeVisible()
  await page.waitForTimeout(600)
  await capture(page, "card-detail")
})
