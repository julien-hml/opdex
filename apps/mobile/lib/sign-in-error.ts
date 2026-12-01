// What to show when Discord sign-in can't start. The API refuses a callback it
// doesn't trust: in Expo Go the app comes back on exp://, which production
// only accepts once it is added to TRUSTED_ORIGINS.
export const signInErrorMessage = (
  error: { code?: string; message?: string } | null | undefined,
  inExpoGo: boolean,
) => {
  if (!error) {
    return null
  }

  if (error.code === "INVALID_CALLBACK_URL" && inExpoGo) {
    return "This server doesn't accept sign-in from Expo Go. Add the exp:// address to its TRUSTED_ORIGINS, or use a development build."
  }

  return error.message
    ? `Sign-in failed: ${error.message}`
    : "Sign-in failed. Try again."
}
