import type { Page } from "@playwright/test"
import { writeFile } from "node:fs/promises"
import path from "node:path"
import { expect, test } from "../e2e/fixtures"
import { capture, gotoHydrated } from "./helpers"

test.use({ stubImages: false })

const tiles = (page: Page) =>
  page.getByRole("listitem").filter({ has: page.getByTestId("card-tile") })

const setCopies = async (
  page: Page,
  {
    nth,
    copies,
    wanted = false,
  }: { nth: number; copies: number; wanted?: boolean },
) => {
  const tile = tiles(page).nth(nth)

  await tile.hover()
  for (let copy = 0; copy < copies; copy += 1) {
    // eslint-disable-next-line no-await-in-loop
    await tile.getByTestId("quantity-increment").click()
  }

  if (wanted) {
    await tile.getByTestId("wanted-toggle").click()
  }
}

// A small OP-09 binder: some owned, a few duplicates, a few wanted.
const fillBinder = async (page: Page) => {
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
    // eslint-disable-next-line no-await-in-loop
    await setCopies(page, { nth, copies: 0, wanted: true })
  }

  await page.waitForLoadState("networkidle")
}

const saveImage = async (page: Page, name: string) => {
  const src = await page.getByTestId("list-image-preview").getAttribute("src")

  await writeFile(
    path.resolve(import.meta.dirname, `../../../docs/screenshots/${name}.png`),
    Buffer.from(src!.replace(/^data:image\/png;base64,/u, ""), "base64"),
  )
}

test("set page: progress, stepper and wanted hearts", async ({
  page,
  signIn,
}) => {
  await signIn("Zweird")
  await fillBinder(page)
  await page.mouse.move(0, 0)
  await gotoHydrated(page, "/sets/OP-09?lang=en")
  await expect(page.getByTestId("set-panel-owned")).toHaveText("6")
  await tiles(page).nth(4).hover()
  // The router restores the scroll of the earlier visit.
  await page.evaluate(() => window.scrollTo(0, 0))
  await capture(page, "set-progress-panel")

  await page.getByTestId("list-image-open").click()
  await expect(page.getByTestId("list-image-preview")).toBeVisible()
  await capture(page, "list-image-dialog")
  await saveImage(page, "list-image-dark")
  await page.getByTestId("list-image-light").click()
  await page.getByTestId("list-image-section-collection").click()
  await expect(page.getByTestId("list-image-preview")).toBeVisible()
  await saveImage(page, "list-image-light")
})

test("collection: grouped by set with filters, sets by type", async ({
  page,
  signIn,
}) => {
  await signIn("Zweird")
  await fillBinder(page)
  await gotoHydrated(page, "/sets/ST-01?lang=en")
  await setCopies(page, { nth: 0, copies: 2 })
  await page.waitForLoadState("networkidle")

  await gotoHydrated(page, "/collection?lang=en&view=cards")
  await expect(page.getByTestId("set-group")).toHaveCount(2)
  await page.evaluate(() => window.scrollTo(0, 0))
  await capture(page, "collection-grouped")

  await gotoHydrated(page, "/collection?lang=en&view=wanted")
  await capture(page, "collection-wanted")

  await gotoHydrated(page, "/collection?lang=en")
  await capture(page, "collection-sets-by-type")
})

test("set page: only the missing cards", async ({ page, signIn }) => {
  await signIn("Zweird")
  await fillBinder(page)
  await page.mouse.move(0, 0)
  await gotoHydrated(page, "/sets/OP-09?lang=en&owned=missing")
  await expect(page.getByTestId("ownership-missing")).toHaveAttribute(
    "aria-current",
    "true",
  )
  await page.evaluate(() => window.scrollTo(0, 0))
  await capture(page, "set-missing-cards")
})

test("set page: every language at once", async ({ page, signIn }) => {
  await signIn("Zweird")
  await fillBinder(page)
  await page.mouse.move(0, 0)
  await gotoHydrated(page, "/sets/OP-09?lang=all")
  await expect(page.getByTestId("set-panel-value")).toHaveText(/€/u)
  await page.evaluate(() => window.scrollTo(0, 0))
  await capture(page, "set-all-languages")
})
