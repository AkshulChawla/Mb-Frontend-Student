import { demoDelay, getDemoDashboard, isDemoMode } from '../demo'
import { apiGet, studentApiEndpoints } from './api'
import type { StudentDashboardData } from '../types/dashboard'

/**
 * Student dashboard over the real API. Me-scoped: the server resolves the
 * student from the access token, so no studentId is ever sent.
 *
 * A draft course is a valid 200 with course / progress / upcomingLiveClass
 * null and recentRecordings empty. Throws `ApiError` on failure.
 *
 * Demo mode returns sample dashboard data without calling the network.
 */
export const studentDashboardService = {
  /** GET /api/student/dashboard — one call, no query params. */
  getDashboardData(): Promise<StudentDashboardData> {
    if (isDemoMode()) {
      return demoDelay(getDemoDashboard())
    }

    return apiGet<StudentDashboardData>(studentApiEndpoints.dashboard)
  },
}
