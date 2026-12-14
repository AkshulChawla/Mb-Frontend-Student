import type { CourseDeliveryType, DashboardCourseStatus } from './dashboard'

export type StudentAccountStatus = 'active' | 'inactive'

/** Active enrollment summary. `status` is always "active" on this payload. */
export interface StudentProfileEnrollment {
  id: string
  status: 'active'
  /** ISO-8601 instant with offset (not date-only) — format in the UI. */
  enrolledAt: string
}

/** Enrolled course summary — the same shape the dashboard returns. */
export interface StudentProfileCourse {
  id: string
  title: string
  description: string
  deliveryType: CourseDeliveryType
  duration: string
  /** Calendar date `YYYY-MM-DD` — format in the UI without timezone shifts. */
  startDate: string
  /** "draft" | "active" — never completed/paused. */
  status: DashboardCourseStatus
}

/**
 * GET /api/student/profile payload. A draft course is a valid 200 with
 * `course: null` — personal and enrollment details still render.
 */
export interface StudentProfile {
  id: string
  /** Read-only STU-0001-style id. Display only — never sent anywhere. */
  displayId: string
  name: string
  email: string
  /** E.164 (e.g. +919876543210) — format for display in the UI. */
  phone: string
  status: StudentAccountStatus
  avatarUrl: string | null
  /** ISO-8601 instant with offset. */
  createdAt: string
  enrollment: StudentProfileEnrollment
  course: StudentProfileCourse | null
}

export type ProfileLoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: StudentProfile }
