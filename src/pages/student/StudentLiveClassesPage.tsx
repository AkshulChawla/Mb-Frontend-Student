import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { CurrentLiveClass } from '../../components/live-classes/CurrentLiveClass'
import { LiveClassFilters } from '../../components/live-classes/LiveClassFilters'
import { LiveClassList } from '../../components/live-classes/LiveClassList'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { PageEmpty, PageError } from '../../components/ui/PageState'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { isApiError } from '../../services/api'
import { studentLiveClassService } from '../../services/studentLiveClassService'
import type {
  LiveClassFilter,
  LiveClassesLoadState,
} from '../../types/liveClass'
import './StudentLiveClassesPage.css'

const FALLBACK_ERROR_MESSAGE =
  'Something went wrong while loading your classes.'

interface LiveClassesLocationState {
  classId?: string
}

export function StudentLiveClassesPage() {
  const location = useLocation()
  const highlightedClassId = (location.state as LiveClassesLocationState | null)
    ?.classId

  const [loadState, setLoadState] = useState<LiveClassesLoadState>({
    status: 'loading',
  })
  const [reloadKey, setReloadKey] = useState(0)
  const [filter, setFilter] = useState<LiveClassFilter>('all')

  useEffect(() => {
    let cancelled = false

    async function loadLiveClasses() {
      setLoadState({ status: 'loading' })

      try {
        // Me-scoped: the server resolves the student from the access token.
        const data = await studentLiveClassService.getLiveClasses()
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

    void loadLiveClasses()

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  useEffect(() => {
    if (loadState.status !== 'ready' || !highlightedClassId) {
      return
    }

    const node = document.getElementById(`live-class-${highlightedClassId}`)
    node?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [highlightedClassId, loadState])

  const summary = useMemo(() => {
    if (loadState.status !== 'ready') {
      return null
    }

    const { classes } = loadState.data
    const completed = classes.filter((item) => item.status === 'completed').length
    const live = classes.filter((item) => item.status === 'live').length
    const upcoming = classes.filter((item) => item.status === 'upcoming').length

    return { total: classes.length, completed, live, upcoming }
  }, [loadState])

  if (loadState.status === 'loading') {
    return <PageSkeleton variant="stack" />
  }

  if (loadState.status === 'error') {
    return (
      <PageError
        title="Unable to load live classes"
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

  if (loadState.data.classes.length === 0) {
    return (
      <PageEmpty
        title="No upcoming classes"
        message="We could not find a live class schedule for your course. If you recently enrolled, try again in a moment."
        action={
          <Button to="/student/recordings" variant="outline">
            View recordings
          </Button>
        }
      />
    )
  }

  return (
    <div className="portal-content">
      <PageHeader
        eyebrow="Student schedule"
        title="Live Classes"
        description="Attend your scheduled live classes and continue your learning journey."
      >
        {summary ? (
          <p className="page-header__meta">
            {summary.total} classes · {summary.completed} completed ·{' '}
            {summary.live} live · {summary.upcoming} upcoming
          </p>
        ) : null}
      </PageHeader>

      <CurrentLiveClass
        currentClass={loadState.data.currentClass}
        nextClass={loadState.data.nextClass}
      />

      <section className="live-schedule" aria-labelledby="live-schedule-heading">
        <div className="live-schedule__header">
          <div>
            <p className="live-section-label">Full schedule</p>
            <h2 id="live-schedule-heading">All classes</h2>
          </div>
          <LiveClassFilters
            value={filter}
            classes={loadState.data.classes}
            onChange={setFilter}
          />
        </div>

        <LiveClassList
          classes={loadState.data.classes}
          filter={filter}
          highlightedClassId={highlightedClassId}
        />
      </section>
    </div>
  )
}
