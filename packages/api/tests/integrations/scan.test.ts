import { eq } from "drizzle-orm"
import { beforeEach, describe, expect, it } from "vitest"
import { cardPrints } from "../../src/db/schema"
import { getPrintQuantities } from "../../src/lib/collection/get-quantities"
import type { ClaudeClient } from "../../src/lib/scan/claude"
import { scanCard } from "../../src/lib/scan/scan-card"
import { updateUserSettings } from "../../src/lib/settings/user-settings"
import type { CardImageStore } from "../../src/types/http"
import { signIn } from "../helpers/auth"
import { seedFixtureCatalog } from "../helpers/catalog"
import { db, useTestDb } from "../helpers/db"

const photo = { data: "cGhvdG8=", mediaType: "image/jpeg" as const }

// Answers each Claude call with the next JSON, and records the requests.
const fakeClaude = (...answers: unknown[]) => {
  const calls: unknown[] = []
  const client = {
    beta: {
      messages: {
        create: (body: unknown) => {
          calls.push(body)

          return Promise.resolve({
            // eslint-disable-next-line camelcase -- Anthropic API field
            stop_reason: "end_turn",
            content: [{ type: "text", text: JSON.stringify(answers.shift()) }],
          })
        },
      },
    },
  } as unknown as ClaudeClient

  return { client, calls }
}

// Every image exists in the mirror.
const fullStore: CardImageStore = {
  get: () =>
    Promise.resolve({
      body: new Response("image-bytes").body!,
      httpMetadata: {},
    }),
}

const printIdOf = async (officialId: string) => {
  const [print] = await db
    .select()
    .from(cardPrints)
    .where(eq(cardPrints.officialId, officialId))

  return print.id
}

const scanWith = (claude: ClaudeClient, images?: CardImageStore) =>
  scanCard(db, { claude, images }, { userId, photo })

let userId = ""

useTestDb()

beforeEach(async () => {
  await seedFixtureCatalog(db)
  userId = (await signIn(db)).user.id
})

describe("scanCard", () => {
  it("finds the print among its parallels and adds a copy", async () => {
    const claude = fakeClaude(
      { number: "op09 - 001", language: "fr" },
      { officialId: "OP09-001_p1" },
    )
    const printId = await printIdOf("OP09-001_p1")

    expect(await scanWith(claude.client, fullStore)).toMatchObject({
      status: "found",
      number: "OP09-001",
      language: "fr",
      printId,
      certain: true,
      added: 1,
    })
    // The photo, then every print of the number to compare with.
    expect(JSON.stringify(claude.calls[1])).toContain("OP09-001_p1")
    expect(await getPrintQuantities(db, { userId, printId })).toEqual({
      fr: 1,
    })

    await scanWith(
      fakeClaude(
        { number: "OP09-001", language: "fr" },
        { officialId: "OP09-001_p1" },
      ).client,
      fullStore,
    )
    expect(await getPrintQuantities(db, { userId, printId })).toEqual({
      fr: 2,
    })
  })

  it("lets the user pick when the prints cannot be compared", async () => {
    const result = await scanWith(
      fakeClaude({ number: "OP09-001", language: "en" }).client,
    )

    expect(result).toMatchObject({
      status: "found",
      printId: await printIdOf("OP09-001"),
      certain: false,
      added: null,
    })
    expect(
      result.status === "found" && result.candidates.length,
    ).toBeGreaterThan(1)
  })

  it("does not add the copy when automatic adds are off", async () => {
    await updateUserSettings(db, { userId, autoAddScans: false })

    const result = await scanWith(
      fakeClaude(
        { number: "OP09-001", language: "en" },
        { officialId: "OP09-001" },
      ).client,
      fullStore,
    )

    expect(result).toMatchObject({ certain: true, added: null })
  })

  it("tells unreadable photos and unknown numbers apart", async () => {
    expect(
      await scanWith(fakeClaude({ number: "", language: "unknown" }).client),
    ).toEqual({ status: "unreadable" })
    expect(
      await scanWith(fakeClaude({ number: "OP99-999", language: "en" }).client),
    ).toEqual({ status: "unknownCard", number: "OP99-999" })
  })
})
