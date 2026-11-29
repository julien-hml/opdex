import type { Page } from "@playwright/test"
import { expect, test } from "../e2e/fixtures"
import { capture, gotoHydrated } from "./helpers"

test.use({ stubImages: false })

const tiles = (page: Page) =>
  page.getByRole("listitem").filter({ has: page.getByTestId("card-tile") })

const setCopies = async (
  page: Page,
  { nth, copies }: { nth: number; copies: number },
) => {
  const tile = tiles(page).nth(nth)

  await tile.hover()
  for (let copy = 0; copy < copies; copy += 1) {
    // eslint-disable-next-line no-await-in-loop
    await tile.getByTestId("quantity-increment").click()
  }
}

test("collection: grouped by set, with filters", async ({ page, signIn }) => {
  await signIn("Zweird")
  await gotoHydrated(page, "/sets/OP-09?lang=en")
  for (const [nth, copies] of [
    [0, 1],
    [1, 3],
    [2, 1],
    [3, 2],
    [5, 1],
    [6, 1],
  ] as const) {
    // eslint-disable-next-line no-await-in-loop
    await setCopies(page, { nth, copies })
  }

  await gotoHydrated(page, "/sets/ST-01?lang=en")
  await setCopies(page, { nth: 0, copies: 2 })
  await page.waitForLoadState("networkidle")

  await gotoHydrated(page, "/collection?lang=en&view=cards")
  await expect(page.getByTestId("set-group")).toHaveCount(2)
  await page.evaluate(() => window.scrollTo(0, 0))
  await capture(page, "collection-grouped")
})

test("collection: wanted cards", async ({ page, signIn }) => {
  await signIn("Zweird")
  await gotoHydrated(page, "/sets/OP-09?lang=en")
  for (const nth of [4, 7, 8, 9, 10]) {
    const tile = tiles(page).nth(nth)

    // eslint-disable-next-line no-await-in-loop
    await tile.hover()
    // eslint-disable-next-line no-await-in-loop
    await tile.getByTestId("wanted-toggle").click()
  }

  await page.waitForLoadState("networkidle")
  await gotoHydrated(page, "/collection?lang=en&view=wanted")
  await expect(page.getByTestId("card-tile")).toHaveCount(5)
  await capture(page, "collection-wanted")
})

test("set page: my progress", async ({ page, signIn }) => {
  await signIn("Zweird")
  await gotoHydrated(page, "/sets/OP-09?lang=en")
  for (const [nth, copies] of [
    [0, 1],
    [1, 3],
    [2, 1],
    [3, 2],
    [5, 1],
    [6, 1],
  ] as const) {
    // eslint-disable-next-line no-await-in-loop
    await setCopies(page, { nth, copies })
  }

  for (const nth of [4, 7, 8, 9, 10]) {
    const tile = tiles(page).nth(nth)

    // eslint-disable-next-line no-await-in-loop
    await tile.hover()
    // eslint-disable-next-line no-await-in-loop
    await tile.getByTestId("wanted-toggle").click()
  }

  await page.waitForLoadState("networkidle")
  await page.mouse.move(0, 0)
  await gotoHydrated(page, "/sets/OP-09?lang=en")
  await expect(page.getByTestId("set-panel-owned")).toHaveText("6")
  await tiles(page).nth(4).hover()
  // The router restores the scroll of the earlier visit.
  await page.evaluate(() => window.scrollTo(0, 0))
  await capture(page, "set-progress-panel")
})
