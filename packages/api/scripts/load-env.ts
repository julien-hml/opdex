import { config } from "dotenv"

// Package .env first, then the repo root one (no symlink needed).
config({ path: [".env", "../../.env"], quiet: true })
