import "../scripts/load-env"

// Real .env values win; these fallbacks let the suites run without one (CI).
const defaults: Record<string, string> = {
  DATABASE_URL: "postgresql://opdex:opdex@localhost:5432/opdex",
  DATABASE_URL_TEST: "postgresql://opdex:opdex@localhost:5433/opdex_test",
}

for (const [key, value] of Object.entries(defaults)) {
  process.env[key] ??= value
}
