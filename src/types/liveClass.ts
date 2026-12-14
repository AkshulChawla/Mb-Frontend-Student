import type { LiveClassStatus } from './dashboard'

export type { LiveClassStatus }

/** Client-side only — the API has no filter query params. */
export type LiveClassFilter = 'all' | 'upcoming' | 'live' | 'completed'

/**
 * One live class after GET /api/student/live-classes is mapped for the UI.
 * Instants are ISO-8601 with offset — format date/time in the UI.
 * Status is admin-controlled; never derive or flip it from the clock.
 * The API `liveUrl` is resolved to `videoId` and discarded.
 */
export interface StudentLiveClass {
  id: string
  /** Class.dayNumber on the server. */
  classNumber: number
  title: string
  description: string | null
  /** ISO-8601 instant with offset, e.g. `2026-03-19T19:00:00+05:30`. */
  scheduledStart: string
  durationMinutes: number | null
  /** ISO-8601 instant with offset, or null. */
  scheduledEnd: string | null
  status: LiveClassStatus
  /**
   * YouTube video id for the in-app player. Non-null ONLY while
   * status === 'live' and a playable id could be resolved. Never a
   * watch/share URL — those are stripped at the service boundary.
   */
  videoId: string | null
}

/** In-app live playback — videoId only, never a watch/share URL. */
export interface LiveClassPlayback {
  classId: string
  classNumber: number
  title: string
  scheduledStart: string
  scheduledEnd: string | null
  durationMinutes: number | null
  videoId: string
}

/** GET /api/student/live-classes payload. */
export interface LiveClassesPageData {
  currentClass: StudentLiveClass | null
  nextClass: StudentLiveClass | null
  classes: StudentLiveClass[]
}

export type LiveClassesLoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'not-found' }
  | { status: 'ready'; data: LiveClassesPageData }
