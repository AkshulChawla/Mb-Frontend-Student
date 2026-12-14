import {
  demoDelay,
  getDemoPlaybackSession,
  getDemoRecordings,
  isDemoMode,
} from '../demo'
import { apiGet, apiPost, ApiError, studentApiEndpoints } from './api'
import type {
  RecordingPlaybackSession,
  RecordingsPageData,
} from '../types/recording'

/**
 * Recordings over the real API. Me-scoped: the server resolves the student
 * from the access token, so no studentId is ever sent.
 *
 * The list is metadata only — never a source URL. Watching requires a
 * separate playback-session call, and the player builds the in-app YouTube
 * embed from `playback.videoId`.
 *
 * A draft or missing course is a 404 `NO_ENROLLED_COURSE` ApiError — the
 * page maps it to its not-found state. Search and availability filters stay
 * client-side; the endpoints take no query params.
 *
 * Demo mode returns sample recordings / playback without calling the network.
 */
export const studentRecordingService = {
  /** GET /api/student/recordings — one call, no query params. */
  getRecordingsPageData(): Promise<RecordingsPageData> {
    if (isDemoMode()) {
      return demoDelay(getDemoRecordings())
    }

    return apiGet<RecordingsPageData>(studentApiEndpoints.recordings)
  },

  /**
   * POST /api/student/recordings/:recordingId/playback-session — empty body.
   * 404 RECORDING_NOT_FOUND / 409 RECORDING_UNPUBLISHED surface as ApiError;
   * the player renders `error.message`.
   */
  createPlaybackSession(
    recordingId: string,
  ): Promise<RecordingPlaybackSession> {
    if (isDemoMode()) {
      const session = getDemoPlaybackSession(recordingId)
      if (!session) {
        return Promise.reject(
          new ApiError({
            status: 404,
            code: 'RECORDING_NOT_FOUND',
            message: 'Recording not found.',
          }),
        )
      }
      return demoDelay(session)
    }

    return apiPost<RecordingPlaybackSession>(
      studentApiEndpoints.recordingPlaybackSession(recordingId),
      {},
    )
  },
}
