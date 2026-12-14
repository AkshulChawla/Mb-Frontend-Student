import {
  accessTokenStore,
  apiGet,
  apiPost,
  refreshSession,
  studentApiEndpoints,
} from './api'
import type {
  LoginCredentials,
  LoginSession,
  SetupMpinPayload,
  Student,
} from '../types/student'

type EmptyObject = Record<string, never>

/**
 * Student authentication over the real API. Throws `ApiError` on failure.
 * The access token lives in `accessTokenStore` (memory only) — nothing
 * here persists anything.
 */
export const studentAuthService = {
  /** POST /api/student/auth/login — stores the access token, returns the student. */
  async login(credentials: LoginCredentials): Promise<Student> {
    const session = await apiPost<LoginSession>(
      studentApiEndpoints.login,
      credentials,
    )
    accessTokenStore.set(session.accessToken)
    return session.student
  },

  /**
   * POST /api/student/auth/setup-mpin — success is 200 {} with no token,
   * no session, no cookie. The student signs in afterwards.
   */
  async setupMpin(payload: SetupMpinPayload): Promise<void> {
    await apiPost<EmptyObject>(studentApiEndpoints.setupMpin, payload)
  },

  /** POST /api/student/auth/refresh — single-flight; updates the in-memory token. */
  refresh(): Promise<void> {
    return refreshSession()
  },

  /** GET /api/student/me — identity only ({ id, name, email }), Bearer auth. */
  me(): Promise<Student> {
    return apiGet<Student>(studentApiEndpoints.me)
  },

  /**
   * POST /api/student/auth/logout — idempotent on the server; the in-memory
   * token is dropped even if the request fails.
   */
  async logout(): Promise<void> {
    try {
      await apiPost<EmptyObject>(studentApiEndpoints.logout)
    } finally {
      accessTokenStore.clear()
    }
  },

  /**
   * App-load session restore: exchange the HttpOnly refresh cookie for an
   * access token, then fetch the identity. Resolves null when signed out.
   */
  async restoreSession(): Promise<Student | null> {
    try {
      await refreshSession()
      return await studentAuthService.me()
    } catch {
      return null
    }
  },
}
