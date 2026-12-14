import { demoDelay, getDemoCourse, isDemoMode } from '../demo'
import { apiGet, studentApiEndpoints } from './api'
import type { MyCoursePageData } from '../types/course'

/**
 * My Course over the real API. Me-scoped: the server resolves the student
 * from the access token, so no studentId or courseId is ever sent.
 *
 * A draft or missing course is a 404 `NO_ENROLLED_COURSE` ApiError — the
 * page maps it to its not-found state. Classes arrive ordered by dayNumber.
 *
 * Demo mode returns sample course data without calling the network.
 */
export const studentCourseService = {
  /** GET /api/student/course — one call, no query params. */
  getMyCourse(): Promise<MyCoursePageData> {
    if (isDemoMode()) {
      return demoDelay(getDemoCourse())
    }

    return apiGet<MyCoursePageData>(studentApiEndpoints.course)
  },
}
