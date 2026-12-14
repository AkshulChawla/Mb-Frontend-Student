import { useEffect, useState } from 'react'
import { CourseOverviewCard } from '../../components/dashboard/CourseOverviewCard'
import { ProgressSection } from '../../components/dashboard/ProgressSection'
import { QuickNavigation } from '../../components/dashboard/QuickNavigation'
import { RecentRecordings } from '../../components/dashboard/RecentRecordings'
import { UpcomingLiveClassCard } from '../../components/dashboard/UpcomingLiveClassCard'
import { WelcomeSection } from '../../components/dashboard/WelcomeSection'
import { PageError } from '../../components/ui/PageState'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { isApiError } from '../../services/api'
import { studentDashboardService } from '../../services/studentDashboardService'
import type { DashboardLoadState } from '../../types/dashboard'
import './StudentDashboardPage.css'

const FALLBACK_ERROR_MESSAGE =
  'Something went wrong while loading your dashboard.'

export function StudentDashboardPage() {
  const { student } = useAuth()
  const [loadState, setLoadState] = useState<DashboardLoadState>({
    status: 'loading',
  })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadDashboard() {
      setLoadState({ status: 'loading' })

      try {
        // Me-scoped: the server resolves the student from the access token.
        const data = await studentDashboardService.getDashboardData()
        if (!cancelled) {
          setLoadState({ status: 'ready', data })
        }
      } catch (error) {
        if (!cancelled) {
          setLoadState({
            status: 'error',
            message: isApiError(error) ? error.message : FALLBACK_ERROR_MESSAGE,
          })
        }
      }
    }

    void loadDashboard()

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  if (loadState.status === 'loading') {
    return <PageSkeleton variant="dashboard" />
  }

  if (loadState.status === 'error') {
    return (
      <PageError
        title="Unable to load dashboard"
        message={loadState.message}
        onRetry={() => setReloadKey((key) => key + 1)}
      />
    )
  }

  return (
    <div className="portal-content">
      <WelcomeSection studentName={student?.name ?? 'Student'} />

      <div className="dashboard-page__grid">
        <div className="dashboard-page__primary">
          <CourseOverviewCard course={loadState.data.course} />
          <ProgressSection progress={loadState.data.progress} />
          <UpcomingLiveClassCard liveClass={loadState.data.upcomingLiveClass} />
        </div>

        <aside className="dashboard-page__aside">
          <RecentRecordings recordings={loadState.data.recentRecordings} />
          <QuickNavigation />
        </aside>
      </div>
    </div>
  )
}
