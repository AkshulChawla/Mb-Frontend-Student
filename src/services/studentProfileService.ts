import { apiGet, studentApiEndpoints } from './api'
import type { StudentProfile } from '../types/profile'

/**
 * Student profile over the real API. Me-scoped: the server resolves the
 * student from the access token, so no studentId is ever sent.
 *
 * A draft course is a valid 200 with `course: null` — personal and
 * enrollment details are still returned. Throws `ApiError` on failure.
 */
export const studentProfileService = {
  /** GET /api/student/profile — one call, no query params, read-only. */
  getProfile(): Promise<StudentProfile> {
    return apiGet<StudentProfile>(studentApiEndpoints.profile)
  },
}
