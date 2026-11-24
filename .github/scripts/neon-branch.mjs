// Creates (or reuses) the Neon branch of a pull request and writes its
// connection string to $GITHUB_OUTPUT as `db_url`. Talks to the Neon API
// directly so that errors are printed with Neon's own message.
import { appendFileSync } from "node:fs"

const { NEON_API_KEY, NEON_PROJECT_ID, PARENT, BRANCH, GITHUB_OUTPUT } =
  process.env
const base = `https://console.neon.tech/api/v2/projects/${NEON_PROJECT_ID}`

const fail = (message) => {
  console.error(`::error::${message}`)
  process.exit(1)
}

const neon = async (path, init = {}) => {
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${NEON_API_KEY}`,
      "content-type": "application/json",
      accept: "application/json",
    },
  })
  const body = await response.json().catch(() => ({}))

  if (!response.ok) {
    if (/expiration/u.test(body.message ?? "")) {
      console.error(
        `::error::Remove the expiration date of the Neon branch "${PARENT}" (Neon console → Branches → ${PARENT}).`,
      )
    }

    fail(
      `Neon API ${init.method ?? "GET"} ${path} → ${response.status}: ${body.message ?? JSON.stringify(body)}`,
    )
  }

  return body
}

const { branches } = await neon("/branches")
const parent = branches.find((branch) => branch.name === PARENT)

if (!parent) {
  fail(
    `No Neon branch named "${PARENT}" to copy previews from (see README, PR preview deployments).`,
  )
}

let branch = branches.find((candidate) => candidate.name === BRANCH)

if (branch) {
  console.log(`Reusing Neon branch ${BRANCH} (${branch.id})`)
} else {
  const created = await neon("/branches", {
    method: "POST",
    body: JSON.stringify({
      branch: { name: BRANCH, parent_id: parent.id },
      endpoints: [{ type: "read_write" }],
    }),
  })
  branch = created.branch
  console.log(`Created Neon branch ${BRANCH} (${branch.id}) from ${PARENT}`)
}

// The branch inherits the parent's databases and roles: use the first one.
const { databases } = await neon(`/branches/${branch.id}/databases`)
const database = databases[0] ?? fail("The preview branch has no database.")
const query = new URLSearchParams({
  branch_id: branch.id,
  database_name: database.name,
  role_name: database.owner_name,
})
const { uri } = await neon(`/connection_uri?${query}`)

console.log(`::add-mask::${uri}`)
appendFileSync(GITHUB_OUTPUT, `db_url=${uri}\n`)
