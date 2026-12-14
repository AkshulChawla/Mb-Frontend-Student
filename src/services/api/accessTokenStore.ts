const LEGACY_MOCK_SESSION_KEY = 'student_portal_session'

/**
 * The mock auth service persisted a fake session under this key.
 * Real sessions live in memory only, so purge the leftover once at load.
 */
try {
  localStorage.removeItem(LEGACY_MOCK_SESSION_KEY)
} catch {
  // Storage unavailable — nothing to purge.
}

let accessToken: string | null = null

/**
 * In-memory access token singleton. The token must never be written to
 * localStorage, sessionStorage, or a cookie; a page reload intentionally
 * loses it and the session is restored via the HttpOnly refresh cookie.
 */
export const accessTokenStore = {
  get(): string | null {
    return accessToken
  },
  set(token: string): void {
    accessToken = token
  },
  clear(): void {
    accessToken = null
  },
}
