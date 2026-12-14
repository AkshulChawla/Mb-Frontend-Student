import { demoDelay, getDemoLiveClasses, isDemoMode } from '../demo'
import { apiGet, studentApiEndpoints } from './api'
import type {
  LiveClassesPageData,
  LiveClassStatus,
  StudentLiveClass,
} from '../types/liveClass'
import { extractYouTubeVideoId, isYouTubeVideoId } from '../utils/youtubeVideoId'

/**
 * Wire shape from GET /api/student/live-classes. `liveUrl` is a YouTube
 * watch/live URL and must never reach UI state — it is resolved to `videoId`
 * and discarded in this service.
 */
interface LiveClassDto {
  id: string
  classNumber: number
  title: string
  description: string | null
  scheduledStart: string
  durationMinutes: number | null
  scheduledEnd: string | null
  status: LiveClassStatus
  liveUrl?: string | null
  videoId?: string | null
}

interface LiveClassesPageDto {
  currentClass: LiveClassDto | null
  nextClass: LiveClassDto | null
  classes: LiveClassDto[]
}

function resolveLiveClassVideoId(dto: LiveClassDto): string | null {
  if (dto.status !== 'live') {
    return null
  }

  if (typeof dto.videoId === 'string' && isYouTubeVideoId(dto.videoId.trim())) {
    return dto.videoId.trim()
  }

  return extractYouTubeVideoId(dto.liveUrl)
}

function toStudentLiveClass(dto: LiveClassDto): StudentLiveClass {
  return {
    id: dto.id,
    classNumber: dto.classNumber,
    title: dto.title,
    description: dto.description,
    scheduledStart: dto.scheduledStart,
    durationMinutes: dto.durationMinutes,
    scheduledEnd: dto.scheduledEnd,
    status: dto.status,
    videoId: resolveLiveClassVideoId(dto),
  }
}

function toLiveClassesPageData(dto: LiveClassesPageDto): LiveClassesPageData {
  return {
    currentClass: dto.currentClass ? toStudentLiveClass(dto.currentClass) : null,
    nextClass: dto.nextClass ? toStudentLiveClass(dto.nextClass) : null,
    classes: dto.classes.map(toStudentLiveClass),
  }
}

/**
 * Live Classes over the real API. Me-scoped: the server resolves the student
 * from the access token, so no studentId is ever sent.
 *
 * A draft or missing course is a 404 `NO_ENROLLED_COURSE` ApiError — the page
 * maps it to its not-found state. Status filters stay client-side; the
 * endpoint takes no query params.
 *
 * Joinable classes expose a YouTube `videoId` for the in-app player only.
 * The API's `liveUrl` is never stored or rendered.
 *
 * Demo mode returns sample live-class data without calling the network.
 */
export const studentLiveClassService = {
  /** GET /api/student/live-classes — one call, no query params. */
  async getLiveClasses(): Promise<LiveClassesPageData> {
    if (isDemoMode()) {
      return demoDelay(getDemoLiveClasses())
    }

    const dto = await apiGet<LiveClassesPageDto>(
      studentApiEndpoints.liveClasses,
    )
    return toLiveClassesPageData(dto)
  },
}
