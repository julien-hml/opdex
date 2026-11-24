import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

test.describe("visitor", () => {
  test("can open the sign-in page from the header", async ({ page }) => {
    await gotoHydrated(page, "/")
    await page.getByTestId("sign-in").click()

    await expect(page).toHaveURL(/\/sign-in$/u)
    await expect(page.getByTestId("sign-in-discord")).toBeVisible()
  })

  test("is sent to Discord to sign in", async ({ page }) => {
    await page.route("https://discord.com/**", (route) =>
      route.fulfill({ body: "Discord OAuth" }),
    )
    await gotoHydrated(page, "/sign-in")
    await page.getByTestId("sign-in-discord").click()

    await page.waitForURL(/discord\.com\/api\/oauth2\/authorize/u)
    const url = new URL(page.url())

    expect(url.searchParams.get("redirect_uri")).toBe(
      "http://localhost:3000/api/auth/callback/discord",
    )
  })
})

test.describe("signed-in user", () => {
  test("sees their account menu and can sign out", async ({ page, signIn }) => {
    await signIn()
    await gotoHydrated(page, "/")

    await expect(page.getByTestId("user-menu")).toBeVisible()
    await page.getByTestId("user-menu").click()
    await expect(page.getByRole("menuitem", { name: "Sign out" })).toBeVisible()

    await page.getByRole("menuitem", { name: "Sign out" }).click()
    await expect(page.getByTestId("sign-in")).toBeVisible()
  })

  test("is redirected away from the sign-in page", async ({ page, signIn }) => {
    await signIn()
    await gotoHydrated(page, "/sign-in")

    await expect(page).toHaveURL("http://localhost:3000/")
  })
})
