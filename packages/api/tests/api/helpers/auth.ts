import { vi } from "vitest"
import type { AuthUser } from "../../../src/auth"

// Shared fake for `createAuth`: tests set the session returned by getSession.
export const fakeAuth = {
  api: { getSession: vi.fn() },
  handler: vi.fn(),
}

export const signInAs = (user: AuthUser | null) => {
  fakeAuth.api.getSession.mockResolvedValue(
    user ? { user, session: { id: "session", userId: user.id } } : null,
  )
}
