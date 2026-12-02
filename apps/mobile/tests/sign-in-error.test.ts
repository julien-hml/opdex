import { describe, expect, it } from "vitest"
import { signInErrorMessage } from "@/lib/sign-in-error"

describe("signInErrorMessage", () => {
  it("says nothing without an error", () => {
    expect(signInErrorMessage(null, true)).toBeNull()
  })

  it("explains the refused exp:// callback in Expo Go", () => {
    expect(
      signInErrorMessage(
        { code: "INVALID_CALLBACK_URL", message: "Invalid callbackURL" },
        true,
      ),
    ).toMatch(/Expo Go/u)
  })

  it("shows the API's message otherwise", () => {
    expect(
      signInErrorMessage(
        { code: "INVALID_CALLBACK_URL", message: "Invalid callbackURL" },
        false,
      ),
    ).toBe("Sign-in failed: Invalid callbackURL")
    expect(signInErrorMessage({}, false)).toBe("Sign-in failed. Try again.")
  })
})
