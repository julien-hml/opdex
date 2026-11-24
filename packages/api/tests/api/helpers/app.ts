import type { Database } from "../../../src/db"
import type { ApiBindings } from "../../../src/types/http"

// Route tests mock every lib function, so the database is never queried: an
// Empty object is enough to satisfy the context middleware.
export const testDatabase = {} as Database

export const testEnv: ApiBindings = {
  DATABASE_URL: "postgresql://opdex:opdex@localhost:5433/opdex_test",
}
