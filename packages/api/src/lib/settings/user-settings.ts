import { eq } from "drizzle-orm"
import type { Database } from "../../db"
import { userSettings } from "../../db/schema"
import type { CardLanguage } from "../cards/constants"

export type UserSettings = { cardLanguage: CardLanguage | null }

const DEFAULT_SETTINGS: UserSettings = { cardLanguage: null }

export const getUserSettings = async (
  db: Database,
  userId: string,
): Promise<UserSettings> => {
  const rows = await db
    .select({ cardLanguage: userSettings.cardLanguage })
    .from(userSettings)
    .where(eq(userSettings.userId, userId))

  // No row until the user changes a setting.
  return rows.at(0) ?? DEFAULT_SETTINGS
}

export const updateUserSettings = async (
  db: Database,
  { userId, ...settings }: { userId: string } & UserSettings,
): Promise<UserSettings> => {
  const [row] = await db
    .insert(userSettings)
    .values({ userId, ...settings })
    .onConflictDoUpdate({
      target: userSettings.userId,
      set: { ...settings, updatedAt: new Date() },
    })
    .returning({ cardLanguage: userSettings.cardLanguage })

  return row
}
