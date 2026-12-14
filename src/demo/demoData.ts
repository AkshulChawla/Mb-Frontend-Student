import type { MyCoursePageData } from '../types/course'
import type { StudentDashboardData } from '../types/dashboard'
import type { LiveClassesPageData } from '../types/liveClass'
import type { StudentProfile } from '../types/profile'
import type {
  RecordingPlaybackSession,
  RecordingsPageData,
} from '../types/recording'
import { DEMO_CREDENTIALS, DEMO_STUDENT } from './demoCredentials'

/** Public YouTube sample used for live + recording playback in demos. */
const DEMO_YOUTUBE_VIDEO_ID = 'M7lc1UVf-VE'

function atLocalDay(dayOffset: number, hour: number, minute = 0): string {
  const date = new Date()
  date.setDate(date.getDate() + dayOffset)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

const course = {
  id: 'demo-course-001',
  title: 'Market Blueprints Foundation',
  description:
    'A practical foundation course covering market structure, risk, and live trade frameworks for new investors.',
  deliveryType: 'live' as const,
  duration: '8 weeks',
  startDate: atLocalDay(-21, 0).slice(0, 10),
  status: 'active' as const,
}

const progress = {
  completedClasses: 4,
  totalClasses: 8,
  remainingClasses: 4,
  percentage: 50,
}

const classes = [
  {
    id: 'demo-class-01',
    classNumber: 1,
    title: 'Orientation & Market Basics',
    description: 'How the portal works and core market vocabulary.',
    scheduledStart: atLocalDay(-21, 19),
    durationMinutes: 60,
    scheduledEnd: atLocalDay(-21, 20),
    status: 'completed' as const,
    recordingAvailable: true,
    videoId: DEMO_YOUTUBE_VIDEO_ID,
  },
  {
    id: 'demo-class-02',
    classNumber: 2,
    title: 'Reading Price Action',
    description: 'Candles, structure, and simple pattern recognition.',
    scheduledStart: atLocalDay(-14, 19),
    durationMinutes: 75,
    scheduledEnd: atLocalDay(-14, 20, 15),
    status: 'completed' as const,
    recordingAvailable: true,
    videoId: DEMO_YOUTUBE_VIDEO_ID,
  },
  {
    id: 'demo-class-03',
    classNumber: 3,
    title: 'Risk & Position Sizing',
    description: 'Protecting capital before chasing entries.',
    scheduledStart: atLocalDay(-7, 19),
    durationMinutes: 60,
    scheduledEnd: atLocalDay(-7, 20),
    status: 'completed' as const,
    recordingAvailable: true,
    videoId: DEMO_YOUTUBE_VIDEO_ID,
  },
  {
    id: 'demo-class-04',
    classNumber: 4,
    title: 'Trade Journal Habits',
    description: 'Building a repeatable review loop after each session.',
    scheduledStart: atLocalDay(-3, 19),
    durationMinutes: 55,
    scheduledEnd: atLocalDay(-3, 19, 55),
    status: 'completed' as const,
    recordingAvailable: true,
    videoId: DEMO_YOUTUBE_VIDEO_ID,
  },
  {
    id: 'demo-class-05',
    classNumber: 5,
    title: 'Live Market Walkthrough',
    description: 'Real-time chart commentary and Q&A.',
    scheduledStart: atLocalDay(0, 19),
    durationMinutes: 90,
    scheduledEnd: atLocalDay(0, 20, 30),
    status: 'live' as const,
    recordingAvailable: false,
    videoId: DEMO_YOUTUBE_VIDEO_ID,
  },
  {
    id: 'demo-class-06',
    classNumber: 6,
    title: 'Swing Setups Clinic',
    description: 'Building multi-day setups with clear invalidation.',
    scheduledStart: atLocalDay(3, 19),
    durationMinutes: 60,
    scheduledEnd: atLocalDay(3, 20),
    status: 'upcoming' as const,
    recordingAvailable: false,
    videoId: null,
  },
  {
    id: 'demo-class-07',
    classNumber: 7,
    title: 'Options Awareness',
    description: 'When options help — and when they hurt beginners.',
    scheduledStart: atLocalDay(7, 19),
    durationMinutes: 70,
    scheduledEnd: atLocalDay(7, 20, 10),
    status: 'upcoming' as const,
    recordingAvailable: false,
    videoId: null,
  },
  {
    id: 'demo-class-08',
    classNumber: 8,
    title: 'Capstone Review',
    description: 'Putting the full framework together before graduation.',
    scheduledStart: atLocalDay(14, 19),
    durationMinutes: 80,
    scheduledEnd: atLocalDay(14, 20, 20),
    status: 'upcoming' as const,
    recordingAvailable: false,
    videoId: null,
  },
]

const liveClass = classes.find((item) => item.status === 'live')!

const recordings = classes
  .filter((item) => item.status === 'completed')
  .map((item) => ({
    recordingId: item.recordingAvailable ? `demo-rec-${item.classNumber}` : null,
    classId: item.id,
    classNumber: item.classNumber,
    title: item.title,
    description: item.description,
    date: item.scheduledStart,
    durationMinutes: item.durationMinutes,
    available: item.recordingAvailable,
  }))

const latestRecording = recordings.find((item) => item.available) ?? null

/** Tiny delay so demo screens feel like a real network round-trip. */
export function demoDelay<T>(value: T, ms = 280): Promise<T> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(value), ms)
  })
}

export function getDemoDashboard(): StudentDashboardData {
  return {
    course,
    progress,
    upcomingLiveClass: {
      id: liveClass.id,
      classNumber: liveClass.classNumber,
      title: liveClass.title,
      description: liveClass.description,
      scheduledStart: liveClass.scheduledStart,
      durationMinutes: liveClass.durationMinutes,
      scheduledEnd: liveClass.scheduledEnd,
      status: liveClass.status,
    },
    recentRecordings: recordings.filter((item) => item.available).slice(0, 3),
  }
}

export function getDemoCourse(): MyCoursePageData {
  return {
    course,
    progress,
    classes: classes.map(
      ({
        id,
        classNumber,
        title,
        description,
        scheduledStart,
        durationMinutes,
        scheduledEnd,
        status,
        recordingAvailable,
      }) => ({
        id,
        classNumber,
        title,
        description,
        scheduledStart,
        durationMinutes,
        scheduledEnd,
        status,
        recordingAvailable,
      }),
    ),
  }
}

export function getDemoLiveClasses(): LiveClassesPageData {
  const mapped = classes.map((item) => ({
    id: item.id,
    classNumber: item.classNumber,
    title: item.title,
    description: item.description,
    scheduledStart: item.scheduledStart,
    durationMinutes: item.durationMinutes,
    scheduledEnd: item.scheduledEnd,
    status: item.status,
    videoId: item.status === 'live' ? item.videoId : null,
  }))

  return {
    currentClass: mapped.find((item) => item.status === 'live') ?? null,
    nextClass: mapped.find((item) => item.status === 'upcoming') ?? null,
    classes: mapped,
  }
}

export function getDemoRecordings(): RecordingsPageData {
  return {
    latestRecording,
    recordings,
  }
}

export function getDemoPlaybackSession(
  recordingId: string,
): RecordingPlaybackSession | null {
  const match = recordings.find((item) => item.recordingId === recordingId)
  if (!match || !match.available || !match.recordingId) return null

  return {
    recordingId: match.recordingId,
    title: match.title,
    classNumber: match.classNumber,
    date: match.date,
    durationMinutes: match.durationMinutes,
    playback: {
      provider: 'youtube',
      videoId: DEMO_YOUTUBE_VIDEO_ID,
    },
  }
}

export function getDemoProfile(): StudentProfile {
  return {
    id: DEMO_STUDENT.id,
    displayId: 'STU-DEMO-01',
    name: DEMO_STUDENT.name,
    email: DEMO_STUDENT.email,
    phone: DEMO_CREDENTIALS.phone,
    status: 'active',
    avatarUrl: null,
    createdAt: atLocalDay(-45, 10),
    enrollment: {
      id: 'demo-enrollment-001',
      status: 'active',
      enrolledAt: atLocalDay(-30, 11),
    },
    course: {
      id: course.id,
      title: course.title,
      description: course.description,
      deliveryType: course.deliveryType,
      duration: course.duration,
      startDate: course.startDate,
      status: course.status,
    },
  }
}
