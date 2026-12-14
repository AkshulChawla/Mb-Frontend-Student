import {
  DEMO_STUDENT,
  demoDelay,
  demoSession,
  isDemoMode,
  matchesDemoCredentials,
} from '../demo'
import {
  accessTokenStore,
  apiGet,
  apiPost,
  ApiError,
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
 *
 * When `VITE_DEMO_MODE=true`, login/session use in-app demo credentials
 * and never hit the network.
 */
export const studentAuthService = {
  /** POST /api/student/auth/login — stores the access token, returns the student. */
  async login(credentials: LoginCredentials): Promise<Student> {
    if (isDemoMode()) {
      await demoDelay(null, 350)
      if (!matchesDemoCredentials(credentials.identifier, credentials.mPin)) {
        throw new ApiError({
          status: 401,
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid credentials.',
        })
      }
      demoSession.save(DEMO_STUDENT)
      return DEMO_STUDENT
    }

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
    if (isDemoMode()) {
      await demoDelay(null, 300)
      if (!/^\d{4}$/.test(payload.mPin) || !payload.token.trim()) {
        throw new ApiError({
          status: 401,
          code: 'INVALID_SETUP_TOKEN',
          message: 'This setup link is invalid or has expired.',
        })
      }
      return
    }

    await apiPost<EmptyObject>(studentApiEndpoints.setupMpin, payload)
  },

  /** POST /api/student/auth/refresh — single-flight; updates the in-memory token. */
  refresh(): Promise<void> {
    if (isDemoMode()) {
      if (!demoSession.restore()) {
        return Promise.reject(
          new ApiError({
            status: 401,
            code: 'UNAUTHORIZED',
            message: 'Session expired. Please sign in again.',
          }),
        )
      }
      return Promise.resolve()
    }

    return refreshSession()
  },

  /** GET /api/student/me — identity only ({ id, name, email }), Bearer auth. */
  me(): Promise<Student> {
    if (isDemoMode()) {
      const student = demoSession.restore()
      if (!student) {
        return Promise.reject(
          new ApiError({
            status: 401,
            code: 'UNAUTHORIZED',
            message: 'Session expired. Please sign in again.',
          }),
        )
      }
      return demoDelay(student)
    }

    return apiGet<Student>(studentApiEndpoints.me)
  },

  /**
   * POST /api/student/auth/logout — idempotent on the server; the in-memory
   * token is dropped even if the request fails.
   */
  async logout(): Promise<void> {
    if (isDemoMode()) {
      demoSession.clear()
      return
    }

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
    if (isDemoMode()) {
      return demoSession.restore()
    }

    try {
      await refreshSession()
    } catch {
      return null
    }
    try {
      return await studentAuthService.me()
    } catch {
      return null
    }
  },
}
