import { accessTokenStore } from './accessTokenStore'
import { ApiError, type ApiErrorDetail } from './apiError'
import { studentApiEndpoints } from './endpoints'

const STUDENT_API_PREFIX = '/api/student/'
const AUTH_PATH_PREFIX = '/api/student/auth/'
const LOGIN_ROUTE = '/student/login'

/**
 * Signed-out pages. A failed refresh on these (e.g. the boot-time restore
 * while a new student sets their mPIN) must not hard-redirect to login.
 */
const GUEST_ROUTES: ReadonlySet<string> = new Set([
  LOGIN_ROUTE,
  '/student/setup-mpin',
])

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

/**
 * The only endpoints allowed to carry the HttpOnly refresh cookie.
 * Every other call (including GET /api/student/me) must omit credentials
 * or CORS fails.
 */
const CREDENTIALED_AUTH_PATHS: ReadonlySet<string> = new Set([
  studentApiEndpoints.login,
  studentApiEndpoints.setupMpin,
  studentApiEndpoints.refresh,
  studentApiEndpoints.logout,
])

interface SuccessEnvelope<T> {
  success: true
  data: T
}

interface ErrorEnvelope {
  success: false
  error: {
    code: string
    message: string
    details: ApiErrorDetail[]
  }
}

type Envelope<T> = SuccessEnvelope<T> | ErrorEnvelope

interface RequestOptions {
  method?: 'GET' | 'POST'
  body?: unknown
}

function assertStudentApiPath(path: string): void {
  if (!path.startsWith(STUDENT_API_PREFIX)) {
    throw new Error(
      `Refusing to call "${path}": the student client may only call ${STUDENT_API_PREFIX}* endpoints.`,
    )
  }
}

function buildRequestInit(path: string, { method = 'GET', body }: RequestOptions): RequestInit {
  const headers = new Headers({ Accept: 'application/json' })

  const accessToken = accessTokenStore.get()
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  const init: RequestInit = {
    method,
    headers,
    credentials: CREDENTIALED_AUTH_PATHS.has(path) ? 'include' : 'omit',
  }

  if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
    init.body = JSON.stringify(body)
  }

  return init
}

async function parseEnvelope<T>(response: Response): Promise<Envelope<T>> {
  try {
    return (await response.json()) as Envelope<T>
  } catch {
    throw new ApiError({
      status: response.status,
      code: 'UNEXPECTED_RESPONSE',
      message: 'Unexpected response from the server. Please try again.',
    })
  }
}

async function performRequest<T>(path: string, options: RequestOptions): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, buildRequestInit(path, options))
  } catch {
    throw new ApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the server. Check your connection and try again.',
    })
  }

  const envelope = await parseEnvelope<T>(response)
  if (envelope.success) {
    return envelope.data
  }

  throw new ApiError({
    status: response.status,
    code: envelope.error.code,
    message: envelope.error.message,
    details: envelope.error.details,
  })
}

let refreshInFlight: Promise<void> | null = null

/**
 * Single-flight refresh. Concurrent 401s share one request — the server
 * treats a second concurrent refresh as replay and revokes the session.
 */
function refreshAccessToken(): Promise<void> {
  refreshInFlight ??= performRefresh().finally(() => {
    refreshInFlight = null
  })
  return refreshInFlight
}

async function performRefresh(): Promise<void> {
  try {
    const { accessToken } = await performRequest<{ accessToken: string }>(
      studentApiEndpoints.refresh,
      { method: 'POST' },
    )
    accessTokenStore.set(accessToken)
  } catch (error) {
    handleSessionExpired()
    throw error
  }
}

/** Any failed refresh: drop the in-memory token and send the student to login. */
function handleSessionExpired(): void {
  accessTokenStore.clear()
  if (!GUEST_ROUTES.has(window.location.pathname)) {
    window.location.replace(LOGIN_ROUTE)
  }
}

/**
 * Exposed for session restore on app load. Shares the same single-flight
 * promise as the 401 retry path.
 */
export function refreshSession(): Promise<void> {
  return refreshAccessToken()
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  assertStudentApiPath(path)

  try {
    return await performRequest<T>(path, options)
  } catch (error) {
    // Refresh-and-retry applies only to expired access tokens. A 401 from an
    // /auth/ endpoint (login, setup-mpin, refresh, logout) is a final answer.
    const canRetry =
      isApiUnauthorized(error) && !path.startsWith(AUTH_PATH_PREFIX)

    if (!canRetry) {
      throw error
    }

    try {
      await refreshAccessToken()
    } catch {
      throw error
    }

    return performRequest<T>(path, options)
  }
}

function isApiUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401
}

export function apiGet<T>(path: string): Promise<T> {
  return apiRequest<T>(path)
}

export function apiPost<T>(path: string, body?: unknown): Promise<T> {
  return apiRequest<T>(path, { method: 'POST', body })
}
