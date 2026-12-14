import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { LatestRecording } from '../../components/recordings/LatestRecording'
import { RecordingFilters } from '../../components/recordings/RecordingFilters'
import { RecordingList } from '../../components/recordings/RecordingList'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { PageEmpty, PageError } from '../../components/ui/PageState'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { useRecordingPlayer } from '../../context/RecordingPlayerContext'
import { isApiError } from '../../services/api'
import { studentRecordingService } from '../../services/studentRecordingService'
import type {
  RecordingAvailabilityFilter,
  RecordingsLoadState,
} from '../../types/recording'
import './StudentRecordingsPage.css'

const FALLBACK_ERROR_MESSAGE =
  'Something went wrong while loading your recordings.'

interface RecordingsLocationState {
  classId?: string
  autoPlay?: boolean
}

export function StudentRecordingsPage() {
  const { openRecording } = useRecordingPlayer()
  const location = useLocation()
  const locationState = location.state as RecordingsLocationState | null
  const highlightedClassId = locationState?.classId
  const autoPlay = Boolean(locationState?.autoPlay)
  const didAutoPlay = useRef(false)

  const [loadState, setLoadState] = useState<RecordingsLoadState>({
    status: 'loading',
  })
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<RecordingAvailabilityFilter>('all')

  useEffect(() => {
    let cancelled = false

    async function loadRecordings() {
      setLoadState({ status: 'loading' })

      try {
        // Me-scoped: the server resolves the student from the access token.
        const data = await studentRecordingService.getRecordingsPageData()
        if (!cancelled) {
          setLoadState({ status: 'ready', data })
        }
      } catch (error) {
        if (cancelled) {
          return
        }

        // Draft or missing course — the endpoint's 404, not a failure.
        if (isApiError(error) && error.code === 'NO_ENROLLED_COURSE') {
          setLoadState({ status: 'not-found' })
          return
        }

        setLoadState({
          status: 'error',
          message: isApiError(error) ? error.message : FALLBACK_ERROR_MESSAGE,
        })
      }
    }

    void loadRecordings()

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  useEffect(() => {
    if (loadState.status !== 'ready' || !highlightedClassId) {
      return
    }

    const node = document.getElementById(`recording-${highlightedClassId}`)
    node?.scrollIntoView({ behavior: 'smooth', block: 'center' })

    if (!autoPlay || didAutoPlay.current) {
      return
    }

    const match = loadState.data.recordings.find(
      (item) => item.classId === highlightedClassId,
    )

    // Watchable only when available with a published recording id.
    if (match?.available && typeof match.recordingId === 'string') {
      didAutoPlay.current = true
      openRecording(match.recordingId)
    }
  }, [autoPlay, highlightedClassId, loadState, openRecording])

  const summary = useMemo(() => {
    if (loadState.status !== 'ready') {
      return null
    }

    const { recordings } = loadState.data
    const available = recordings.filter((item) => item.available).length
    const unavailable = recordings.length - available

    return { total: recordings.length, available, unavailable }
  }, [loadState])

  if (loadState.status === 'loading') {
    return <PageSkeleton variant="stack" />
  }

  if (loadState.status === 'error') {
    return (
      <PageError
        title="Unable to load recordings"
        message={loadState.message}
        onRetry={() => setReloadKey((key) => key + 1)}
      />
    )
  }

  if (loadState.status === 'not-found') {
    return (
      <PageEmpty
        title="No course data"
        message="We could not find an enrolled course for your account. If you recently enrolled, try again in a moment."
        action={
          <Button to="/student/dashboard" variant="primary">
            Back to dashboard
          </Button>
        }
      />
    )
  }

  if (loadState.data.recordings.length === 0) {
    return (
      <PageEmpty
        title="No recordings"
        message="We could not find any class recordings for your course. After live classes are completed, recordings will appear here."
        action={
          <Button to="/student/live-classes" variant="outline">
            View live classes
          </Button>
        }
      />
    )
  }

  return (
    <div className="portal-content">
      <PageHeader
        eyebrow="Student library"
        title="Class Recordings"
        description="Watch previous live classes and revisit important concepts whenever you need."
      >
        {summary ? (
          <p className="page-header__meta">
            {summary.total} recordings · {summary.available} available ·{' '}
            {summary.unavailable} not available yet
          </p>
        ) : null}
      </PageHeader>

      <LatestRecording recording={loadState.data.latestRecording} />

      <section className="rec-library" aria-labelledby="rec-library-heading">
        <div className="rec-library__header">
          <div>
            <p className="rec-section-label">Full library</p>
            <h2 id="rec-library-heading">All recordings</h2>
          </div>
        </div>

        <RecordingFilters
          search={search}
          filter={filter}
          recordings={loadState.data.recordings}
          onSearchChange={setSearch}
          onFilterChange={setFilter}
        />

        <RecordingList
          recordings={loadState.data.recordings}
          search={search}
          filter={filter}
          highlightedClassId={highlightedClassId}
          onClearSearch={() => setSearch('')}
        />
      </section>
    </div>
  )
}
