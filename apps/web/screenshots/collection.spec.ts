import { createDatabase, parseEnv } from "@opdex/api"
import { sql } from "drizzle-orm"
import { expect, test } from "../e2e/fixtures"
import { capture, gotoHydrated } from "./helpers"

// Fills the screenshot user's binder straight in the database: a few sets
// Partially collected in French, with some duplicates.
const fillCollection = async (userId: string) => {
  const env = parseEnv({
    DATABASE_URL: process.env.DATABASE_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  })
  const database = createDatabase(env.DATABASE_URL)

  await database.db.execute(sql`
    insert into collection_items (user_id, print_id, language, quantity)
    select ${userId}, l.print_id, 'fr', 1 + (row_number() over () % 3 = 0)::int
    from card_print_localizations l
    join sets s on s.id = l.set_id
    where l.language = 'fr'
      and (s.code = 'OP-09' or (s.code in ('OP-10', 'ST-15') and random() < 0.4))
    on conflict do nothing
  `)
  await database.close()
}

test.use({ colorScheme: "dark", locale: "fr-FR", stubImages: false })

test("collection: set completion", async ({ page, signIn }) => {
  const user = await signIn("Nami")

  await fillCollection(user.id)
  await gotoHydrated(page, "/collection?lang=fr")
  await expect(page.getByTestId("set-progress").first()).toBeVisible()
  await capture(page, "collection-sets")

  await page.getByTestId("view-duplicates").click()
  await expect(page.getByTestId("card-tile").first()).toBeVisible()
  await capture(page, "collection-duplicates")
})

test("collection: controls in the card detail", async ({ page, signIn }) => {
  await signIn("Zoro")
  await gotoHydrated(page, "/sets/OP-09?lang=fr")
  await page.getByTestId("card-tile").first().click()
  const french = page.getByTestId("collection-fr")

  await french.getByRole("button", { name: "Ajouter un exemplaire" }).click()
  await french.getByRole("button", { name: "Ajouter un exemplaire" }).click()
  await expect(page.getByTestId("quantity-fr")).toHaveText("2")
  await page.waitForTimeout(500)
  await capture(page, "collection-detail")
})

test("collection: stepper on the grid", async ({ page, signIn }) => {
  await signIn("Robin")
  await gotoHydrated(page, "/sets/OP-09?lang=fr")
  const tile = page
    .getByRole("listitem")
    .filter({ has: page.getByTestId("card-tile") })
    .nth(2)

  await tile.hover()
  await tile.getByTestId("quantity-increment").click()
  await expect(tile.getByTestId("quantity-value")).toHaveText("1")
  await tile.getByTestId("quantity-increment").hover()
  await capture(page, "collection-quick-add")
})

test("card language preference in the language menu", async ({ page }) => {
  await gotoHydrated(page, "/sets/OP-09")
  await page.getByTestId("language-switcher").click()
  await page.getByTestId("card-language-preference-jp").click()
  await expect(page.getByTestId("card-language-jp")).toHaveClass(
    /border-primary/u,
  )
  // Radio items keep the menu open: it shows the choice next to the tab.
  await expect(page.getByRole("menu")).toBeVisible()
  await capture(page, "card-language-preference")
})

test("collection: heart and stepper tilt with the card", async ({
  page,
  signIn,
}) => {
  await signIn("Robin")
  await gotoHydrated(page, "/sets/OP-09")
  const tile = page
    .getByRole("listitem")
    .filter({ has: page.getByTestId("card-tile") })
    .nth(1)

  await tile.hover()
  await tile.getByTestId("quantity-increment").click()
  await expect(tile.getByTestId("quantity-value")).toHaveText("1")
  await tile.getByTestId("wanted-toggle").click()
  // The pointer on the heart: the card stays tilted towards it.
  await tile.getByTestId("wanted-toggle").hover()
  await page.waitForTimeout(600)
  const box = (await tile.boundingBox())!

  await page.screenshot({
    path: "../../docs/screenshots/collection-tile-tilt.png",
    clip: {
      x: box.x - 40,
      y: box.y - 40,
      width: box.width + 80,
      height: box.height + 80,
    },
  })
})
