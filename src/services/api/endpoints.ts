/**
 * Every student-client endpoint. The client refuses anything outside
 * /api/student/*, so admin paths can never be called from this app.
 */
export const studentApiEndpoints = {
  login: '/api/student/auth/login',
  setupMpin: '/api/student/auth/setup-mpin',
  refresh: '/api/student/auth/refresh',
  logout: '/api/student/auth/logout',
  me: '/api/student/me',
  dashboard: '/api/student/dashboard',
  course: '/api/student/course',
  profile: '/api/student/profile',
  liveClasses: '/api/student/live-classes',
  recordings: '/api/student/recordings',
  /** `recordingId` is the only student path id. Untrusted — the server re-checks scope. */
  recordingPlaybackSession: (recordingId: string) =>
    `/api/student/recordings/${encodeURIComponent(recordingId)}/playback-session`,
} as const
