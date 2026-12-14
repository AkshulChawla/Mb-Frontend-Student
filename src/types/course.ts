import type { CourseProgress, DashboardCourse, LiveClassStatus } from './dashboard'

export type ClassStatus = LiveClassStatus

/**
 * One class row from GET /api/student/course — schedule metadata only.
 * The payload never carries liveUrl or sourceUrl; `recordingAvailable`
 * is a plain boolean, not a link to playback.
 */
export interface CourseClass {
  id: string
  /** Class.dayNumber — rows arrive ordered by it ascending. */
  classNumber: number
  title: string
  description: string | null
  /** ISO-8601 instant with offset, e.g. `2026-03-19T19:00:00+05:30`. */
  scheduledStart: string
  durationMinutes: number | null
  scheduledEnd: string | null
  /** Admin-controlled — never derived from the clock on the client. */
  status: ClassStatus
  recordingAvailable: boolean
}

/**
 * GET /api/student/course payload. `course` is never null on a 200 —
 * a draft or missing course is a 404 NO_ENROLLED_COURSE instead.
 */
export interface MyCoursePageData {
  course: DashboardCourse
  progress: CourseProgress
  classes: CourseClass[]
}

export type MyCourseLoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'not-found' }
  | { status: 'ready'; data: MyCoursePageData }
