import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

test.describe("tile controls", () => {
  test("the heart and the stepper tilt with the card", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    const card = page
      .locator("li")
      .filter({ has: page.getByTestId("card-tile") })
      .first()
      .locator(".holo-card")

    // Inside the tilting card: they share its transform.
    await card.hover()
    await expect(card.getByTestId("wanted-toggle")).toBeVisible()
    await expect(card.getByTestId("quantity-stepper")).toBeVisible()
    // Enabled once loaded: a disabled button sends no pointer moves.
    await expect(card.getByTestId("wanted-toggle")).toBeEnabled()
    await expect(card.getByTestId("quantity-increment")).toBeEnabled()

    // The pointer on a control keeps the card tilted, towards it.
    await card.getByTestId("wanted-toggle").hover()
    await expect(card).toHaveAttribute("data-active", "")
    const ry = await card.evaluate((el) => el.style.getPropertyValue("--ry"))

    expect(Number.parseFloat(ry)).toBeGreaterThan(0)

    await card.getByTestId("quantity-increment").hover()
    await expect(card).toHaveAttribute("data-active", "")
  })
})
