import { useEffect, useState } from 'react'
import { ClassList } from '../../components/course/ClassList'
import { CourseOverview } from '../../components/course/CourseOverview'
import { CourseProgress } from '../../components/course/CourseProgress'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { PageEmpty, PageError } from '../../components/ui/PageState'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { isApiError } from '../../services/api'
import { studentCourseService } from '../../services/studentCourseService'
import type { MyCourseLoadState } from '../../types/course'
import './StudentCoursePage.css'

const FALLBACK_ERROR_MESSAGE =
  'Something went wrong while loading your course.'

export function StudentCoursePage() {
  const [loadState, setLoadState] = useState<MyCourseLoadState>({
    status: 'loading',
  })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadCourse() {
      setLoadState({ status: 'loading' })

      try {
        // Me-scoped: the server resolves the student from the access token.
        const data = await studentCourseService.getMyCourse()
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

    void loadCourse()

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  if (loadState.status === 'loading') {
    return <PageSkeleton variant="stack" />
  }

  if (loadState.status === 'error') {
    return (
      <PageError
        title="Unable to load your course"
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

  return (
    <div className="portal-content">
      <PageHeader
        eyebrow="Student learning"
        title="My Course"
        description="Review your enrolled program, track progress, and follow the live class path."
      />
      <CourseOverview
        course={loadState.data.course}
        progress={loadState.data.progress}
      />
      <CourseProgress progress={loadState.data.progress} />
      <ClassList classes={loadState.data.classes} />
    </div>
  )
}
