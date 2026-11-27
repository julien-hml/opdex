const ATTEMPTS = 3
const ATTEMPT_TIMEOUT_MS = 10_000

// The official site drops some connections from Cloudflare (522 after ~40s),
// Mostly when a set page asks for every image at once. A fresh connection
// Usually goes through, so give up early on a stuck one and try again.
// A 4xx is a real answer and is returned as is.
export const fetchWithRetry = async (
  url: string,
  init: RequestInit,
): Promise<Response | null> => {
  let last: Response | null = null

  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      last = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
      })

      if (last.status < 500) {
        return last
      }
    } catch {
      last = null
    }
  }

  return last
}
