import { eq } from "drizzle-orm"
import type { Database } from "../../db"
import { userSettings } from "../../db/schema"
import type { CardLanguage } from "../cards/constants"

export type UserSettings = {
  cardLanguage: CardLanguage | null
  autoAddScans: boolean
}

const DEFAULT_SETTINGS: UserSettings = {
  cardLanguage: null,
  autoAddScans: true,
}

const COLUMNS = {
  cardLanguage: userSettings.cardLanguage,
  autoAddScans: userSettings.autoAddScans,
}

export const getUserSettings = async (
  db: Database,
  userId: string,
): Promise<UserSettings> => {
  const rows = await db
    .select(COLUMNS)
    .from(userSettings)
    .where(eq(userSettings.userId, userId))

  // No row until the user changes a setting.
  return rows.at(0) ?? DEFAULT_SETTINGS
}

export const updateUserSettings = async (
  db: Database,
  // Only the settings given change.
  { userId, ...settings }: { userId: string } & Partial<UserSettings>,
): Promise<UserSettings> => {
  const [row] = await db
    .insert(userSettings)
    .values({ userId, ...settings })
    .onConflictDoUpdate({
      target: userSettings.userId,
      set: { ...settings, updatedAt: new Date() },
    })
    .returning(COLUMNS)

  return row
}
