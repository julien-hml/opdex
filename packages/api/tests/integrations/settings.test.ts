import { beforeEach, describe, expect, it } from "vitest"
import {
  getUserSettings,
  updateUserSettings,
} from "../../src/lib/settings/user-settings"
import { signIn } from "../helpers/auth"
import { db, useTestDb } from "../helpers/db"

let userId = ""

useTestDb()

beforeEach(async () => {
  userId = (await signIn(db)).user.id
})

describe("user settings", () => {
  it("follows the interface language until a card language is picked", async () => {
    expect(await getUserSettings(db, userId)).toEqual({
      cardLanguage: null,
      autoAddScans: true,
    })
  })

  it("saves, changes and clears the preferred card language", async () => {
    await updateUserSettings(db, { userId, cardLanguage: "jp" })
    expect(await getUserSettings(db, userId)).toEqual({
      cardLanguage: "jp",
      autoAddScans: true,
    })

    expect(
      await updateUserSettings(db, { userId, cardLanguage: "fr" }),
    ).toEqual({ cardLanguage: "fr", autoAddScans: true })
    expect(await getUserSettings(db, userId)).toEqual({
      cardLanguage: "fr",
      autoAddScans: true,
    })

    await updateUserSettings(db, { userId, cardLanguage: null })
    expect(await getUserSettings(db, userId)).toEqual({
      cardLanguage: null,
      autoAddScans: true,
    })
  })

  it("changes one setting without touching the others", async () => {
    await updateUserSettings(db, { userId, cardLanguage: "jp" })
    await updateUserSettings(db, { userId, autoAddScans: false })

    expect(await getUserSettings(db, userId)).toEqual({
      cardLanguage: "jp",
      autoAddScans: false,
    })
  })

  it("keeps settings per user", async () => {
    const other = (await signIn(db)).user.id

    await updateUserSettings(db, { userId, cardLanguage: "jp" })

    expect(await getUserSettings(db, other)).toEqual({
      cardLanguage: null,
      autoAddScans: true,
    })
  })
})
