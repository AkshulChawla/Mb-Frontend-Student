/** Identity payload returned by login and GET /api/student/me. */
export interface Student {
  id: string
  name: string
  email: string
}

/**
 * POST /api/student/auth/login body. `identifier` is email or phone,
 * sent exactly as typed. `mPin` is exactly 4 digits, never trimmed.
 */
export interface LoginCredentials {
  identifier: string
  mPin: string
}

/** POST /api/student/auth/login success payload. */
export interface LoginSession {
  accessToken: string
  student: Student
}

/** POST /api/student/auth/setup-mpin body. Success grants no session. */
export interface SetupMpinPayload {
  token: string
  mPin: string
}

/** One `error.details` item from a 422 validation failure. */
export interface LoginFieldError {
  field: string
  message: string
}

/** Shape consumed by the login form. */
export interface LoginResult {
  success: boolean
  student?: Student
  error?: string
  /** Field-level details when the API returned 422; empty otherwise. */
  details?: LoginFieldError[]
}
