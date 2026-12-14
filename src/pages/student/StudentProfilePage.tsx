import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AccountInformation } from '../../components/profile/AccountInformation'
import { CourseInformation } from '../../components/profile/CourseInformation'
import { PersonalInformation } from '../../components/profile/PersonalInformation'
import { PageHeader } from '../../components/ui/PageHeader'
import { PageError } from '../../components/ui/PageState'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { isApiError } from '../../services/api'
import { studentProfileService } from '../../services/studentProfileService'
import type { ProfileLoadState } from '../../types/profile'
import './StudentProfilePage.css'

const FALLBACK_ERROR_MESSAGE =
  'Something went wrong while loading your profile.'

export function StudentProfilePage() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [loadState, setLoadState] = useState<ProfileLoadState>({
    status: 'loading',
  })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadProfile() {
      setLoadState({ status: 'loading' })

      try {
        // Me-scoped: the server resolves the student from the access token.
        const data = await studentProfileService.getProfile()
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

    void loadProfile()

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  function handleLogout() {
    logout()
    navigate('/student/login', { replace: true })
  }

  if (loadState.status === 'loading') {
    return <PageSkeleton variant="profile" />
  }

  if (loadState.status === 'error') {
    return (
      <PageError
        title="Unable to load your profile"
        message={loadState.message}
        onRetry={() => setReloadKey((key) => key + 1)}
      />
    )
  }

  return (
    <div className="portal-content">
      <PageHeader
        eyebrow="Student account"
        title="My Profile"
        description="View your account details, enrollment, and course information."
      />

      <div className="profile-page__grid">
        <div className="profile-page__primary">
          <PersonalInformation profile={loadState.data} />
          <CourseInformation course={loadState.data.course} />
        </div>

        <aside className="profile-page__aside">
          <AccountInformation
            profile={loadState.data}
            onLogout={handleLogout}
          />
        </aside>
      </div>
    </div>
  )
}
