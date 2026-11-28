import { faker } from "@faker-js/faker"
import type { AuthUser } from "../../../src/auth"
import type { Database } from "../../../src/db"
import type { ApiBindings } from "../../../src/types/http"

// Route tests mock every lib function, so the database is never queried: an
// Empty object is enough to satisfy the context middleware.
export const testDatabase = {} as Database

export const testEnv: ApiBindings = {
  DATABASE_URL: "postgresql://opdex:opdex@localhost:5433/opdex_test",
  BETTER_AUTH_SECRET: "test-secret-that-is-at-least-32-characters-long",
}

export const buildAuthUser = (overrides: Partial<AuthUser> = {}): AuthUser => ({
  id: faker.string.uuid(),
  name: faker.person.fullName(),
  email: faker.internet.email(),
  emailVerified: true,
  image: faker.image.avatar(),
  role: null,
  banned: false,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
})
