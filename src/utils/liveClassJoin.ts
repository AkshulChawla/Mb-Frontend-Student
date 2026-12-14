import type { LiveClassPlayback, StudentLiveClass } from '../types/liveClass'

export type LiveClassJoinResult =
  | { ok: true; playback: LiveClassPlayback }
  | { ok: false; message: string }

const MISSING_STREAM_MESSAGE =
  'This live class cannot be opened in the portal. Please try again shortly.'

export function canJoinLiveClass(liveClass: StudentLiveClass): boolean {
  return liveClass.status === 'live' && Boolean(liveClass.videoId)
}

/**
 * Builds the in-app playback session from class data. The watch/share URL
 * never leaves the service mapper — only a YouTube video id is passed here.
 */
export function toLiveClassPlayback(
  liveClass: StudentLiveClass,
): LiveClassJoinResult {
  if (!canJoinLiveClass(liveClass) || !liveClass.videoId) {
    return { ok: false, message: MISSING_STREAM_MESSAGE }
  }

  return {
    ok: true,
    playback: {
      classId: liveClass.id,
      classNumber: liveClass.classNumber,
      title: liveClass.title,
      scheduledStart: liveClass.scheduledStart,
      scheduledEnd: liveClass.scheduledEnd,
      durationMinutes: liveClass.durationMinutes,
      videoId: liveClass.videoId,
    },
  }
}
