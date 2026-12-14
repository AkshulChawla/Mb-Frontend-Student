export type RecordingAvailabilityFilter = 'all' | 'available' | 'unavailable'

/**
 * One row per completed class from GET /api/student/recordings.
 * Metadata only — the API never sends sourceUrl, sourceType, or embedSrc
 * on the list. Playback requires a separate playback-session call.
 */
export interface StudentRecording {
  /** Null when the class is completed but no recording is published. */
  recordingId: string | null
  classId: string
  classNumber: number
  title: string
  description: string | null
  /** ISO-8601 instant with offset, e.g. `2026-03-19T19:00:00+05:30`. */
  date: string
  durationMinutes: number | null
  available: boolean
}

/** Phase 1 playback is YouTube-only. The embed is built from `videoId`. */
export interface RecordingPlayback {
  provider: 'youtube'
  videoId: string
}

/**
 * POST /api/student/recordings/:recordingId/playback-session payload.
 * `playback.videoId` is for the in-app player only — never render it.
 */
export interface RecordingPlaybackSession {
  recordingId: string
  title: string
  classNumber: number
  /** ISO-8601 instant with offset. */
  date: string
  durationMinutes: number | null
  playback: RecordingPlayback
}

/**
 * GET /api/student/recordings payload. `latestRecording` is null when
 * nothing is available to watch yet.
 */
export interface RecordingsPageData {
  latestRecording: StudentRecording | null
  recordings: StudentRecording[]
}

export type RecordingsLoadState =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: RecordingsPageData }
