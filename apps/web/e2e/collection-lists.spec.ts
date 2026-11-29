import type { Page } from "@playwright/test"
import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

const tiles = (page: Page) =>
  page.getByRole("listitem").filter({ has: page.getByTestId("card-tile") })

// Sets copies of the nth tile of a set page with the grid stepper.
const addCopies = async (
  page: Page,
  { nth, copies }: { nth: number; copies: number },
) => {
  const tile = tiles(page).nth(nth)

  await tile.hover()
  for (let copy = 0; copy < copies; copy += 1) {
    // eslint-disable-next-line no-await-in-loop
    await tile.getByTestId("quantity-increment").click()
  }

  await expect(tile.getByTestId("quantity-value")).toHaveText(String(copies))
}

test.describe("collection lists", () => {
  test("a heart puts a card in the wanted view, grouped by set", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    const tile = tiles(page).first()

    await tile.hover()
    await Promise.all([
      page.waitForResponse(
        (r) => r.request().method() === "PUT" && r.url().includes("/wanted/"),
      ),
      tile.getByTestId("wanted-toggle").click(),
    ])
    await expect(tile.getByTestId("wanted-toggle")).toHaveAttribute(
      "aria-pressed",
      "true",
    )
    await expect(page.getByTestId("set-panel-wanted")).toHaveText("1")

    await gotoHydrated(page, "/collection?lang=en&view=wanted")
    await expect(page.getByTestId("stat-wanted")).toHaveText("1")
    await expect(page.getByTestId("set-group")).toHaveCount(1)
    await expect(page.getByTestId("set-group")).toContainText("OP-09")
    await expect(page.getByTestId("card-tile")).toHaveCount(1)

    await Promise.all([
      page.waitForResponse(
        (r) => r.request().method() === "PUT" && r.url().includes("/wanted/"),
      ),
      tiles(page).first().getByTestId("wanted-toggle").click(),
    ])
    await page.reload()
    await expect(page.getByTestId("collection-empty")).toBeVisible()
  })

  test("my cards are grouped by set, with the card-list filters", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    await addCopies(page, { nth: 0, copies: 1 })
    await addCopies(page, { nth: 1, copies: 1 })
    await gotoHydrated(page, "/sets/ST-01?lang=en")
    await addCopies(page, { nth: 0, copies: 1 })

    await gotoHydrated(page, "/collection?lang=en&view=cards")
    await expect(page.getByTestId("set-group")).toHaveCount(2)
    await expect(page.getByTestId("set-group").first()).toContainText("OP-09")
    await expect(page.getByTestId("card-tile")).toHaveCount(3)

    await page.getByTestId("filter-set").click()
    await page.getByRole("option", { name: "ST-01" }).click()
    await expect(page).toHaveURL(/set=ST-01/u)
    await expect(page.getByTestId("set-group")).toHaveCount(1)
    await expect(page.getByTestId("card-tile")).toHaveCount(1)

    // Filters survive switching between the card views.
    await page.getByTestId("view-duplicates").click()
    await expect(page).toHaveURL(/set=ST-01/u)
  })

  test("the collection's sets are split by type", async ({ page, signIn }) => {
    await signIn()
    await gotoHydrated(page, "/collection?lang=en")

    await expect(page.getByTestId("collection-kind").first()).toContainText(
      "Booster",
    )
    expect(await page.getByTestId("collection-kind").count()).toBeGreaterThan(1)
  })

  test("a set page shows my progress", async ({ page, signIn }) => {
    await signIn()
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    const total = await page.getByTestId("card-tile").count()

    await addCopies(page, { nth: 0, copies: 3 })

    const panel = page.getByTestId("set-collection-panel")

    await expect(panel.getByTestId("set-panel-owned")).toHaveText("1")
    await expect(panel.getByTestId("set-panel-missing")).toHaveText(
      String(total - 1),
    )
    await expect(panel.getByTestId("set-panel-copies")).toHaveText("3")
    await expect(panel.getByTestId("set-panel-duplicates")).toHaveText("2")
    await expect(panel.getByTestId("trade-summary")).toHaveText(
      "0 wanted · 2 duplicates to give",
    )
  })

  test("a set page filters its cards, without a set filter", async ({
    page,
  }) => {
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    const total = await page.getByTestId("card-tile").count()

    await expect(page.getByTestId("filter-set")).toHaveCount(0)
    await page.getByTestId("filter-category").click()
    await page.getByRole("option", { name: "Leader" }).click()
    await expect(page).toHaveURL(/category=Leader/u)
    expect(await page.getByTestId("card-tile").count()).toBeLessThan(total)
  })
})

test.describe("list image", () => {
  test("generates an image of my list, dark or light", async ({
    page,
    signIn,
  }) => {
    await signIn("Nami")
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    await addCopies(page, { nth: 0, copies: 2 })
    await page.getByTestId("list-image-open").click()

    const preview = page.getByTestId("list-image-preview")

    await expect(preview).toHaveAttribute("src", /^data:image\/png/u)
    const dark = await preview.getAttribute("src")

    await page.getByTestId("list-image-light").click()
    await expect(preview).not.toHaveAttribute("src", dark ?? "")
    await expect(page.getByTestId("list-image-download")).toHaveAttribute(
      "download",
      /^opdex-nami-op-09-en-light\.png$/u,
    )

    // Wanted only: the other sections can be turned off.
    await page.getByTestId("list-image-section-duplicates").click()
    await expect(preview).toHaveAttribute("src", /^data:image\/png/u)
  })
})
