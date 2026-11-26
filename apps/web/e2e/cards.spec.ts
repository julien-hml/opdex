import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

test.describe("card list", () => {
  test("searches by name and keeps the query in the URL", async ({ page }) => {
    await gotoHydrated(page, "/cards")
    await page.getByTestId("card-search").fill("Shanks")

    await expect(page).toHaveURL(/q=Shanks/u)
    const tiles = page.getByTestId("card-tile")

    await expect(tiles.first().locator("img")).toHaveAttribute(
      "alt",
      /shanks/iu,
    )
    for (const name of await tiles
      .locator("img")
      .evaluateAll((imgs) =>
        imgs.map((img) => img.getAttribute("alt") ?? ""),
      )) {
      expect(name).toMatch(/shanks/iu)
    }
  })

  test("filters by set and color from the URL", async ({ page }) => {
    await gotoHydrated(page, "/cards?set=OP-09&color=Red&category=Leader")

    await expect(page.getByTestId("filter-set")).toContainText("OP-09")
    await expect(page.getByTestId("card-tile").first()).toContainText("OP09")
  })

  test("shows an empty state", async ({ page }) => {
    await gotoHydrated(page, "/cards?q=zzzzzzzz")

    await expect(page.getByTestId("cards-empty")).toBeVisible()
  })
})

test.describe("card detail", () => {
  test("opens from the grid, switches language and closes", async ({
    page,
  }) => {
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    await page.getByTestId("card-tile").first().click()

    const detail = page.getByTestId("card-detail")

    await expect(detail).toBeVisible()
    await expect(page).toHaveURL(/card=[0-9a-f-]{36}/u)
    await expect(page.getByTestId("card-detail-name")).toHaveText("Shanks")

    await page.getByTestId("detail-language-jp").click()
    await expect(page.getByTestId("card-detail-name")).toHaveText("シャンクス")

    await page.keyboard.press("Escape")
    await expect(detail).toBeHidden()
    await expect(page).not.toHaveURL(/card=/u)
  })

  test("loads the detail on hover, before the click", async ({ page }) => {
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    const detailRequest = page.waitForRequest(/\/api\/cards\/[0-9a-f-]{36}/u)

    await page.getByTestId("card-tile").first().hover()
    await detailRequest

    await page.getByTestId("card-tile").first().click()
    await expect(page.getByTestId("card-detail-image")).toBeVisible()
  })

  test("names a single tile for the open / close morph", async ({ page }) => {
    // Every named element is painted above the page during a view
    // transition: naming the whole grid paints it over the dialog.
    const namedTiles = () =>
      page
        .getByTestId("card-tile")
        .locator("img")
        .evaluateAll((images: HTMLImageElement[]) =>
          images
            .filter((image) => image.style.viewTransitionName)
            .map((image) => image.alt),
        )

    await gotoHydrated(page, "/sets/OP-09?lang=en")
    const tile = page.getByTestId("card-tile").nth(2)
    const name = await tile.locator("img").getAttribute("alt")

    await tile.hover()
    await expect.poll(namedTiles).toEqual([name])

    await tile.click()
    await expect(page.getByTestId("card-detail-image")).toBeVisible()
    await expect.poll(namedTiles).toEqual([])

    await page.getByTestId("card-detail-next").click()
    const nextName = await page
      .getByTestId("card-tile")
      .nth(3)
      .locator("img")
      .getAttribute("alt")

    await expect(page.getByTestId("card-detail-name")).toHaveText(
      nextName ?? "",
    )
    await expect.poll(namedTiles).toEqual([])

    // Off the grid, so no tile under the pointer re-arms on close.
    await page.mouse.move(0, 0)
    await page.keyboard.press("Escape")
    await expect(page.getByTestId("card-detail")).toBeHidden()
    // Closing morphs back into the card the dialog showed last.
    await expect.poll(namedTiles).toEqual([nextName])
  })

  test("navigates to the next card", async ({ page }) => {
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    await page.getByTestId("card-tile").first().click()
    const firstUrl = page.url()

    await page.getByTestId("card-detail-next").click()

    await expect(page).not.toHaveURL(firstUrl)
    await expect(page.getByTestId("card-detail-image")).toBeVisible()
  })

  test("can be shared as a link", async ({ page }) => {
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    await page.getByTestId("card-tile").first().click()
    await expect(page.getByTestId("card-detail")).toBeVisible()
    const url = page.url()

    await gotoHydrated(page, url)

    await expect(page.getByTestId("card-detail-name")).toHaveText("Shanks")
  })
})
