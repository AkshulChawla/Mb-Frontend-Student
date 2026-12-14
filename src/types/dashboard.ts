import type { StudentRecording } from './recording'

export type LiveClassStatus = 'upcoming' | 'live' | 'completed'
export type CourseDeliveryType = 'live' | 'recorded'
export type DashboardCourseStatus = 'draft' | 'active'

/**
 * Enrolled course summary as returned by GET /api/student/dashboard and
 * GET /api/student/course.
 */
export interface DashboardCourse {
  id: string
  title: string
  description: string
  deliveryType: CourseDeliveryType
  duration: string
  /** Calendar date `YYYY-MM-DD` — format in the UI without timezone shifts. */
  startDate: string
  status: DashboardCourseStatus
}

export interface CourseProgress {
  completedClasses: number
  totalClasses: number
  remainingClasses: number
  /** 0–100, server-computed. */
  percentage: number
}

/** The live class if one is running, otherwise the first upcoming class. */
export interface UpcomingLiveClass {
  id: string
  classNumber: number
  title: string
  description: string | null
  /** ISO-8601 instant with offset, e.g. `2026-03-19T19:00:00+05:30`. */
  scheduledStart: string
  durationMinutes: number | null
  scheduledEnd: string | null
  status: LiveClassStatus
}

/**
 * Recording metadata only — playback requires a separate playback-session
 * call. Same row shape as GET /api/student/recordings.
 */
export type StudentRecordingItem = StudentRecording

/**
 * GET /api/student/dashboard payload. A draft course is a valid 200 with
 * course / progress / upcomingLiveClass all null and recentRecordings empty —
 * never an error, and never the draft course's title.
 */
export interface StudentDashboardData {
  course: DashboardCourse | null
  progress: CourseProgress | null
  upcomingLiveClass: UpcomingLiveClass | null
  recentRecordings: StudentRecordingItem[]
}

export type DashboardLoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: StudentDashboardData }
